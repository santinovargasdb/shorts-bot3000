// "Cobraba el sueldo en FICHAS… y solo servían en el almacén del patrón" (@lavozdelaburo, lote lvdl-2, orden 12).
// La Forestal, norte de Santa Fe: el sueldo en fichas, la huelga de 1919, el cierre, 1921 y la ley 11.278 (1925).
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Decorados, uno al lado del otro en x:
//   MONTE (60): la mesa de pago, el almacén de la compañía por fuera, rollizos de quebracho, ranchos, tren y puerto.
//   ALMACÉN (0): adentro: mostrador, balanza, pizarra de precios y fichas.
//   FÁBRICA (-60): la fábrica de tanino con su portón: sindicato, huelga, pliego, cierre, gendarmes y velas.
//   CONGRESO (120): la fachada con la cúpula; la ley.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, back, popIn, hop, settle, vivo, camina, habla, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';

const k = await montar('forestal');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(12), entre = (a, b) => a + (b - a) * azar();
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const MX = 60, AX = 0, FX = -60, KX = 120;

// ---------- tiempos ----------
const sueldoT = at('sueldo'), plataT = at('plata', c[0]), fichaT = at('ficha', c[0]), carneT = at('carne', c[0]);
const solo1T = at('solo', c[1]), almac1T = at('almacen', c[1]), comp1T = at('compania', c[1]);
const burlaT = at('burla', c[2]), plata3T = at('plata', c[2]), todoT = at('todo', c[2]), comp3T = at('compania', c[2]);
const norteT = at('norte', c[3]), ingT = at('inglesa', c[3]), quebT = at('quebracho', c[3]);
const pueT = at('pueblos', c[4]), trenT = at('tren', c[4]), puertoT = at('puerto', c[4]), mantT = at('mantiene', c[4]), poliT = at('policia', c[4]);
const preT = at('precios', c[5]), subenT = at('suben', c[5]), balT = at('balanza', c[5]), diezT = at('diez', c[5]), sieteT = at('siete', c[5]);
const casT = at('casino', c[6]), bancaT = at('banca', c[6]), precT = at('precios', c[6]);
const sindT = at('sindicato', c[7]);
const dicT = at('diciembre', c[8]), paranT = at('paran', c[8]), reclT = at('reclamos', c[8]), ultT = at('ultimo', c[8]), respT = at('respeto', c[8]);
const mesT = at('mes', c[9]), aceptaT = at('acepta', c[9]), casiT = at('casi', aceptaT);
const cierraT = at('cierra', c[10]), milesT = at('miles', c[10]), trabT = at('trabajo', c[10]);
const pagadaT = at('pagada', c[11]), reprT = at('reprime', c[11]);
const denT = at('denuncias', c[12]), muertT = at('muertos', c[12]);
const fichasT = at('fichas', c[13]), congT = at('congreso', c[13]);
const prohT = at('prohibe', c[14]), valesT = at('vales', c[14]);
const monT = at('moneda', c[15]), nuncaT = at('nunca', c[15]), almac15T = at('almacen', c[15]);
const hoyT = at('hoy', c[16]), diceT = at('dice', c[16]);
const ficha17T = at('ficha', c[17]), dejoT = at('dejo', c[17]), sueldo17T = at('sueldo', c[17]);
const TIRA = c[17] + 0.05;                                                               // tira la ficha: el remate empieza con la frase

// ---------- materiales, piezas y objetos ----------
const [tierra, tablas, piso, revoque, revoqueB, ladrillo, adoquin, vereda, chapa, muroFab] = await Promise.all([
  L.pbr('asphalt_02', 0.25, [1.15, 0.86, 0.62]), L.pbr('brown_planks_05', 0.4), L.pbr('brown_planks_05', 0.3, [1.2, 1.05, 0.88]),
  L.pbr('beige_wall_001', 0.25, [1.0, 0.9, 0.74]), L.pbr('beige_wall_001', 0.25, [0.86, 0.92, 0.86]), L.pbr('brick_wall_001', 0.3),
  L.pbr('cobblestone_01', 0.8), L.pbr('asphalt_02', 0.25, [1.05, 1.0, 0.95]), L.pbr('corrugated_iron', 0.3, [0.8, 0.72, 0.64]), L.pbr('factory_wall', 0.2)]);
const maderaOsc = toon([0.30, 0.16, 0.08], 0.62), maderaMed = toon([0.52, 0.32, 0.16], 0.65), maderaClara = toon([0.78, 0.56, 0.32], 0.7);
const quebracho = toon([0.50, 0.16, 0.08], 0.62), quebCorte = toon([0.86, 0.45, 0.26], 0.72);              // quebracho colorado
const bronce = toon([0.92, 0.66, 0.22], 0.72), papel = toon([0.97, 0.95, 0.88], 0.85), carneMat = toon([0.78, 0.18, 0.16], 0.7);
const billeteMat = toon([0.50, 0.72, 0.50], 0.8), monedaMat = toon([0.85, 0.85, 0.82], 0.7), pizarra = toon([0.10, 0.16, 0.12], 0.7);
const pasto = toon([0.36, 0.56, 0.16], 0.7), agua = liso([0.10, 0.28, 0.34], 0.15, [0.10, 0.25, 0.30], 0.2), hierro = liso([0.07, 0.07, 0.07], 0.4);
const marco = liso([0.10, 0.08, 0.06], 0.5), vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.55, 0.70, 0.90], 0.18);
const VERDE = [[0.20, 0.45, 0.12], [0.28, 0.55, 0.15], [0.16, 0.38, 0.10], [0.40, 0.58, 0.18]].map(x => toon(x, 0.66));
const cupulaMat = toon([0.42, 0.62, 0.52], 0.7), piedraCong = toon([0.88, 0.84, 0.74], 0.78);
await Promise.all([L.cargarPiezas(), L.cargarObjetos(['Barrel_01', 'wooden_crate_01', 'old_military_crate', 'hand_truck', 'modular_electricity_poles', 'industrial_wall_lamp', 'wooden_bucket_01'])]);

const { bolaTex, llamaTex, chispaTex, cruzTex, figura, ver, llamaEn, manoMundo } = efectos(L);
const { ventana, arbol, copas } = decorado(L, { marco, vidrio, repisa: ladrillo }, 12);

/** Ficha de bronce: disco que mira a la cámara, con su leyenda. */
function ficha(padre, r = 0.1, grande = false) {
  const g = new THREE.Group(); padre.add(g);
  const d = cil(r, r * 0.16, [0, 0, 0], bronce, 32, g); d.rotation.x = Math.PI / 2;
  const borde = new THREE.Mesh(new THREE.TorusGeometry(r * 0.86, r * 0.035, 6, 32), toon([0.55, 0.36, 0.10], 0.6)); borde.rotation.x = Math.PI / 2; borde.position.y = -r * 0.09; g.add(borde);
  if (grande) for (const [t, h, z] of [['1 KILO', r * 0.34, r * 0.18], ['CARNE', r * 0.26, -r * 0.22]]) texto(t, h, '#5a2e0a', { padre: g }).position.set(0, -r * 0.1, z);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
/** Hacha: mango y hoja. Origen en la mano. */
function hacha(padre) {
  const g = new THREE.Group(); padre.add(g);
  cil(0.025, 0.85, [0, 0, 0.3], maderaClara, 8, g); caja([0.2, 0.03, 0.13], [0.09, 0, 0.68], hierro, [0, 0, 0], g);
  return g;
}
/** Rollizo de quebracho acostado a lo largo de x. */
function rollizo(x, y, z, largo = 2.4, r = 0.2, padre) {
  const m = cil(r, largo, [x, y, z], quebracho, 14, padre); m.rotation.y = Math.PI / 2;
  const t = cil(r * 0.92, 0.02, [x - largo / 2 - 0.005, y, z], quebCorte, 14, padre); t.rotation.y = Math.PI / 2; return m;
}

// ============================== MONTE ==============================
const gMonte = en(new THREE.Group()); mundo.add(gMonte);
caja([60, 50, 0.2], [MX, 10, -0.1], tierra);
for (const [x, y, w, d] of [[MX - 9, 3, 6, 8], [MX + 11, 2, 6, 6], [MX - 2, 15, 30, 6]]) caja([w, d, 0.04], [x, y, 0.02], pasto);
// la mesa de pago
const MESA = V3(MX + 0.6, 2.15, 0);
caja([1.3, 0.7, 0.07], [MESA.x, MESA.y, 0.8], maderaMed); for (const [dx, dy] of [[-0.58, -0.3], [0.58, -0.3], [-0.58, 0.3], [0.58, 0.3]]) caja([0.06, 0.06, 0.8], [MESA.x + dx, MESA.y + dy, 0.4], maderaOsc);
caja([0.5, 0.35, 0.02], [MESA.x - 0.25, MESA.y + 0.05, 0.845], papel);                                                       // la planilla
const cajonFichas = caja([0.36, 0.26, 0.14], [MESA.x + 0.35, MESA.y + 0.08, 0.9], maderaOsc);
const fichasMesa = Array.from({ length: 8 }, (_, i) => { const f = ficha(gMonte, 0.05); f.position.set(MESA.x + 0.25 + (i % 4) * 0.06, MESA.y - 0.02, 0.98 + Math.floor(i / 4) * 0.02); f.rotation.x = -rad(70); return f; });
const cartelMesa = new THREE.Group(); gMonte.add(cartelMesa); caja([0.9, 0.02, 0.3], [0, 0, 0], papel, [0, 0, 0], cartelMesa);
texto('SUELDO EN', 0.075, '#1d2a52', { padre: cartelMesa }).position.set(0, -0.015, 0.06); texto('MONEDA NACIONAL', 0.065, '#1d2a52', { padre: cartelMesa }).position.set(0, -0.015, -0.06);
cartelMesa.position.set(MESA.x, MESA.y - 0.36, 0.68); cartelMesa.visible = false;
// el almacén de la compañía, por fuera
const ALMF = V3(MX + 1.6, 7.2, 0);
caja([8, 4, 4.4], [ALMF.x, ALMF.y + 2, 2.2], revoque); caja([8.4, 4.4, 0.3], [ALMF.x, ALMF.y + 2, 4.5], chapa);
caja([1.4, 0.1, 2.5], [ALMF.x - 0.6, ALMF.y - 0.02, 1.25], liso([0.08, 0.05, 0.03], 0.6)); caja([1.6, 0.15, 0.15], [ALMF.x - 0.6, ALMF.y - 0.05, 2.55], maderaOsc);
for (const dx of [-3.0, 1.6]) { caja([1.4, 0.1, 1.3], [ALMF.x + dx, ALMF.y - 0.03, 1.7], vidrio); caja([1.55, 0.12, 0.1], [ALMF.x + dx, ALMF.y - 0.05, 1.0], maderaOsc); }
caja([5.4, 0.12, 0.8], [ALMF.x, ALMF.y - 0.06, 3.4], toon([0.12, 0.18, 0.32], 0.6));
texto('ALMACÉN', 0.42, '#f3d27a', { padre: gMonte }).position.set(ALMF.x, ALMF.y - 0.14, 3.5); texto('LA FORESTAL', 0.2, '#f3e8c8', { padre: gMonte }).position.set(ALMF.x, ALMF.y - 0.14, 3.12);
caja([8.6, 1.6, 0.1], [ALMF.x, ALMF.y - 0.7, 2.9], chapa, [rad(12), 0, 0]);                                                     // alero
for (const dx of [-3.8, 0.6, 3.8]) caja([0.1, 0.1, 2.85], [ALMF.x + dx, ALMF.y - 1.4, 1.42], maderaOsc);
traer('wooden_crate_01', [ALMF.x + 3.2, ALMF.y - 1.0, 0], 0.3); traer('old_military_crate', [ALMF.x + 2.3, ALMF.y - 0.9, 0], 0.6); traer('wooden_bucket_01', [ALMF.x - 2.0, ALMF.y - 1.0, 0], 0.2);
const BARRIL = V3(MX - 1.55, 2.8, 0); traer('wooden_bucket_01', [BARRIL.x, BARRIL.y, 0], 0.4, 1.6);                                           // ahí cae la ficha al final
// rollizos de quebracho
const PILA = V3(MX - 4.2, 3.6, 0);
for (const [dz, n] of [[0.2, 4], [0.56, 3], [0.92, 2]]) for (let i = 0; i < n; i++) rollizo(PILA.x, PILA.y - 0.6 + i * 0.4 + (4 - n) * 0.2, dz, 2.4, 0.19, gMonte);
const letQ = texto('QUEBRACHO', 0.2, '#f3e2b8', { padre: gMonte }); letQ.position.set(PILA.x, PILA.y - 0.95, 1.3); caja([1.6, 0.03, 0.34], [PILA.x, PILA.y - 0.92, 1.3], maderaOsc);
const TRONCO = V3(MX - 6.4, 2.4, 0);                                                                                                  // el árbol que hachan
cil(0.28, 0.6, [TRONCO.x, TRONCO.y, 0.3], quebracho, 14); cil(0.25, 0.02, [TRONCO.x, TRONCO.y, 0.61], quebCorte, 14);
const astillas = Array.from({ length: 10 }, (_, i) => ({ m: figura(bolaTex, [0.95, 0.55, 0.32], gMonte), a: i * 0.6, v: entre(0.6, 1.3) }));
// el monte detrás
for (const [x, y, a] of [[MX - 10, 9, 5.5], [MX - 7.5, 12, 6.5], [MX - 13, 14, 6], [MX - 4, 16, 7], [MX + 6, 18, 6.5], [MX - 9, 19, 7.5], [MX + 1, 21, 7],
  [MX + 11, 20, 6], [MX - 15, 7, 6], [MX + 16, 15, 6.5], [MX - 2, 24, 8], [MX + 9, 25, 7.5], [MX - 6.5, 5.5, 5]]) arbol(x, y, a, VERDE, gMonte);
// ranchos de la compañía (el pueblo)
for (let i = 0; i < 4; i++) { const x = MX + 7.5 + i * 3.4, y = 5.5 + (i % 2) * 0.8;
  caja([2.6, 2.4, 2.2], [x, y, 1.1], i % 2 ? revoqueB : revoque); caja([2.9, 2.7, 0.12], [x, y, 2.35], chapa, [rad(8), 0, 0]);
  caja([0.7, 0.06, 1.5], [x - 0.5, y - 1.22, 0.75], maderaOsc); caja([0.55, 0.06, 0.5], [x + 0.6, y - 1.22, 1.4], vidrio); }
// el tren de la compañía con rollizos y el puerto
const VIA = 4.6;
for (const s of [-0.5, 0.5]) caja([60, 0.08, 0.1], [MX, VIA + s, 0.12], hierro);
for (let i = 0; i < 40; i++) caja([0.25, 1.5, 0.08], [MX - 29 + i * 1.5, VIA, 0.04], maderaOsc);
const tren = new THREE.Group(); gMonte.add(tren);
cil(0.6, 2.6, [0, 0, 1.35], toon([0.12, 0.14, 0.16], 0.55), 20, tren).rotation.y = Math.PI / 2; caja([1.4, 1.5, 1.8], [-1.8, 0, 1.6], toon([0.45, 0.10, 0.10], 0.6), [0, 0, 0], tren);
cil(0.18, 0.9, [0.9, 0, 2.3], hierro, 12, tren); caja([3.6, 1.4, 0.4], [-0.5, 0, 0.55], hierro, [0, 0, 0], tren);
for (let w = 0; w < 3; w++) { const x0 = -5.0 - w * 3.6; caja([3.2, 1.4, 0.3], [x0, 0, 0.6], maderaMed, [0, 0, 0], tren);
  for (const [dy, dz] of [[-0.35, 0.95], [0.35, 0.95], [0, 1.3]]) { const r = cil(0.2, 3.0, [x0, dy, dz], quebracho, 12, tren); r.rotation.y = Math.PI / 2; } }
const humoTren = Array.from({ length: 6 }, (_, i) => ({ m: figura(bolaTex, [0.75, 0.75, 0.76], gMonte), f: i / 6 }));
const PUERTO = V3(MX + 21, 8, 0);
caja([10, 12, 0.05], [PUERTO.x + 3, PUERTO.y + 3, 0.0], agua); caja([2.4, 8, 0.25], [PUERTO.x - 1.2, PUERTO.y + 2, 0.3], tablas);
const barco = new THREE.Group(); gMonte.add(barco); barco.position.set(PUERTO.x + 2.8, PUERTO.y + 3, 0);
caja([2.0, 6.0, 1.0], [0, 0, 0.5], toon([0.18, 0.22, 0.30], 0.6), [0, 0, 0], barco); caja([1.6, 1.6, 1.2], [0, 1.6, 1.6], toon([0.92, 0.9, 0.85], 0.75), [0, 0, 0], barco);
cil(0.2, 1.4, [0, 1.6, 2.8], toon([0.75, 0.15, 0.12], 0.6), 12, barco);
for (const [dz, n] of [[1.2, 3], [1.55, 2]]) for (let i = 0; i < n; i++) { const r = cil(0.18, 2.4, [0, -1.6 + i * 0.4 + (3 - n) * 0.2, dz], quebracho, 12, barco); r.rotation.y = Math.PI / 2; }
const grua = new THREE.Group(); gMonte.add(grua); grua.position.set(PUERTO.x - 1.2, PUERTO.y + 1, 0);
caja([0.25, 0.25, 4.5], [0, 0, 2.25], maderaOsc, [0, 0, 0], grua); const brazo = new THREE.Group(); grua.add(brazo); brazo.position.z = 4.3;
caja([3.4, 0.18, 0.18], [1.5, 0, 0], maderaOsc, [0, 0, 0], brazo);
for (const x of [MX - 18, MX + 30]) traer('modular_electricity_poles', [x, 8.4, 0.1], rad(90));
// la bolsa de plata que el capataz le pasa al vigilante
const bolsa = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), toon([0.72, 0.62, 0.42], 0.7)); bolsa.scale.set(1, 0.8, 1.15); bolsa.castShadow = true; gMonte.add(bolsa);
const bolsaSigno = texto('$', 0.14, '#3a2a1a', { padre: gMonte });
// la ficha del gancho y la plata del final
const fichaMano = ficha(gMonte, 0.075), fichaGrande = ficha(gMonte, 0.32, true);
const billetes = new THREE.Group(); gMonte.add(billetes);
for (let i = 0; i < 3; i++) caja([0.3, 0.012, 0.15], [0, -0.01 * i, 0.04 * i], billeteMat, [0, rad(-8 + 8 * i), 0], billetes);
const monedas = Array.from({ length: 5 }, () => { const m = cil(0.035, 0.012, [0, 0, 0], monedaMat, 16); m.rotation.x = Math.PI / 2; return m; });
const brillo = Array.from({ length: 6 }, (_, i) => ({ m: figura(chispaTex, [1, 1, 1], gMonte), a: i * 1.05 }));

// ============================== ALMACÉN, adentro ==============================
const gAlm = en(new THREE.Group()); mundo.add(gAlm);
caja([14, 12, 0.2], [AX, 3, -0.1], piso);
const pared = (x0, x1, z0, z1) => caja([x1 - x0, 0.5, z1 - z0], [AX + (x0 + x1) / 2, 6.5, (z0 + z1) / 2], revoque);
pared(-7, 7, 0, 3.4); pared(-7, 7, 5.0, 5.8); for (const [x0, x1] of [[-7, -5.2], [-3.4, 3.4], [5.2, 7]]) pared(x0, x1, 3.4, 5.0);
for (const cx of [-4.3, 4.3]) { caja([0.09, 0.2, 1.6], [AX + cx, 6.3, 4.2], marco); caja([1.8, 0.2, 0.09], [AX + cx, 6.3, 4.2], marco); }
caja([0.5, 12, 5.8], [AX - 7, 3, 2.9], revoque); caja([0.5, 12, 5.8], [AX + 7, 3, 2.9], revoque); caja([14.5, 12, 0.3], [AX, 3, 5.9], tablas);
for (const y of [0, 3, 6]) caja([14, 0.3, 0.4], [AX, y, 5.6], maderaOsc);
// estantería con bolsas, latas y botellas
caja([7, 0.6, 3.0], [AX + 0.3, 6.0, 1.5], maderaOsc);
for (const z of [0.3, 1.05, 1.8, 2.55]) caja([6.8, 0.65, 0.06], [AX + 0.3, 5.75, z], maderaMed);
const LATA = [[0.75, 0.15, 0.12], [0.15, 0.35, 0.65], [0.92, 0.80, 0.30], [0.25, 0.50, 0.30], [0.85, 0.85, 0.80]].map(x => toon(x, 0.7));
for (const z of [0.33, 1.08, 1.83]) for (let i = 0; i < 18; i++) { const x = AX - 2.9 + i * 0.36; if (azar() < 0.15) continue;
  if (z < 1) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), papel); b.scale.set(0.16, 0.14, 0.24); b.position.set(x, 5.65, z + 0.24); b.castShadow = true; gAlm.add(b); }
  else cil(0.08, 0.26 + (i % 3) * 0.05, [x, 5.65, z + 0.16], LATA[(i + Math.floor(z * 3)) % 5], 12); }
const cartelSolo = texto('SOLO FICHAS DE LA COMPAÑÍA', 0.16, '#f3e2b8'); cartelSolo.position.set(AX + 0.3, 5.68, 3.12); caja([4.6, 0.05, 0.36], [AX + 0.3, 5.72, 3.12], maderaOsc);
// la pizarra de precios
const PIZ = V3(AX - 4.6, 6.2, 2.2);
caja([1.6, 0.08, 1.4], [PIZ.x, PIZ.y, PIZ.z], pizarra); caja([1.75, 0.06, 1.55], [PIZ.x, PIZ.y + 0.03, PIZ.z], maderaOsc);
texto('PRECIOS', 0.17, '#f3f0e0').position.set(PIZ.x, PIZ.y - 0.06, PIZ.z + 0.48);
texto('CARNE', 0.15, '#f3f0e0').position.set(PIZ.x - 0.35, PIZ.y - 0.06, PIZ.z + 0.12);
texto('YERBA', 0.15, '#f3f0e0').position.set(PIZ.x - 0.35, PIZ.y - 0.06, PIZ.z - 0.28);
const PRECIOS = [['18¢', '25¢'], ['70¢', '1,80']].map(([a, b], i) => [a, b].map((t, j) => { const m = texto(t, 0.17, j ? '#ff8a6a' : '#f3f0e0', { padre: gAlm }); m.position.set(PIZ.x + 0.42, PIZ.y - 0.06, PIZ.z + 0.12 - i * 0.4); return m; }));
// el mostrador
const MO = { x: AX + 0.2, y: 3.0, l: 5.6 };
caja([MO.l, 0.8, 0.95], [MO.x, MO.y, 0.475], maderaMed); caja([MO.l + 0.1, 0.9, 0.06], [MO.x, MO.y, 0.98], maderaClara);
for (let i = 0; i < 6; i++) caja([0.06, 0.02, 0.8], [MO.x - MO.l / 2 + 0.5 + i * 0.92, MO.y - 0.41, 0.48], maderaOsc);
traer('old_military_crate', [AX - 4.3, 2.6, 0], 0.3); traer('wooden_crate_01', [AX + 4.4, 2.4, 0], 0.5); traer('wooden_crate_01', [AX + 4.5, 2.5, 0.75], 0.2, 0.8);
for (const x of [-2.5, 2.5]) { cable([AX + x, 3.2, 5.7], [AX + x, 3.2, 4.3], 0); const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), liso([1, 0.9, 0.7], 0.4, [1, 0.85, 0.6], 1.2)); b.position.set(AX + x, 3.2, 4.15); gAlm.add(b); }
// la balanza: plato, columna y cuadrante de 0 a 10 kg
const BAL = V3(AX + 1.3, 3.0, 1.01);
caja([0.5, 0.4, 0.08], [BAL.x, BAL.y, BAL.z + 0.04], hierro); cil(0.04, 0.5, [BAL.x + 0.18, BAL.y + 0.1, BAL.z + 0.3], hierro, 10);
const platoBal = cil(0.22, 0.03, [BAL.x - 0.05, BAL.y - 0.02, BAL.z + 0.12], monedaMat, 24);
const DIAL = V3(BAL.x + 0.18, BAL.y + 0.05, BAL.z + 0.78);
const disco = cil(0.3, 0.05, [DIAL.x, DIAL.y + 0.04, DIAL.z], hierro, 32); disco.rotation.x = Math.PI / 2;
const cara = cil(0.27, 0.03, [DIAL.x, DIAL.y, DIAL.z], papel, 32); cara.rotation.x = Math.PI / 2;
const angKg = kg => rad(-120 + kg * 24);                                                                                       // 0 kg a la izquierda, 10 kg a la derecha
for (const kg of [0, 2, 4, 6, 8, 10]) { const a = angKg(kg); texto(String(kg), 0.06, kg === 10 ? '#b5231d' : '#222', { padre: gAlm }).position.set(DIAL.x + 0.19 * Math.sin(a), DIAL.y - 0.03, DIAL.z + 0.19 * Math.cos(a)); }
texto('KG', 0.045, '#555', { padre: gAlm }).position.set(DIAL.x, DIAL.y - 0.03, DIAL.z - 0.13);
const aguja = new THREE.Group(); aguja.position.set(DIAL.x, DIAL.y - 0.035, DIAL.z); gAlm.add(aguja); caja([0.018, 0.01, 0.22], [0, 0, 0.09], toon([0.75, 0.1, 0.1], 0.6), [0, 0, 0], aguja);
const carne = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), carneMat); carne.scale.set(0.2, 0.14, 0.08); carne.castShadow = true; gAlm.add(carne);
// las fichas de casino que apila el almacenero
const COLCH = [[0.85, 0.15, 0.12], [0.12, 0.30, 0.70], [0.92, 0.80, 0.25], [0.15, 0.55, 0.25]].map(x => toon(x, 0.7));
const chips = Array.from({ length: 24 }, (_, i) => cil(0.1, 0.03, [AX - 0.15 + Math.floor(i / 6) * 0.22, MO.y - 0.1, 1.03 + (i % 6) * 0.028], COLCH[Math.floor(i / 6)], 20));
const cruzSolo = figura(cruzTex, [1, 1, 1], gAlm);

// ============================== FÁBRICA de tanino y su portón ==============================
const gFab = en(new THREE.Group()); mundo.add(gFab);
caja([50, 40, 0.2], [FX, 8, -0.1], tierra); caja([8, 40, 0.04], [FX, 8, 0.02], adoquin);
caja([20, 6, 7], [FX, 13, 3.5], ladrillo); caja([20.4, 6.4, 0.4], [FX, 13, 7.1], chapa);
for (let i = 0; i < 6; i++) ventana(FX - 8 + i * 3.2, 9.95, 3.8, 1.4, 1.9, 1);
const CHIM = V3(FX + 6.5, 14, 0); cil(0.9, 16, [CHIM.x, CHIM.y, 8], ladrillo, 20); cil(1.05, 0.5, [CHIM.x, CHIM.y, 16], hierro, 20);
caja([9, 0.15, 1.0], [FX, 9.9, 6.0], toon([0.10, 0.12, 0.18], 0.6)); texto('FÁBRICA DE TANINO', 0.5, '#f3d27a', { padre: gFab }).position.set(FX, 9.8, 6.0);
const humo = Array.from({ length: 10 }, (_, i) => ({ m: figura(bolaTex, [0.55, 0.53, 0.52], gFab), f: i / 10, r: entre(1.0, 1.8) }));
// cerco y portón
for (const s of [-1, 1]) { caja([0.4, 0.4, 3.2], [FX + s * 2.4, 6.5, 1.6], ladrillo); for (let i = 0; i < 9; i++) caja([0.06, 0.06, 2.0], [FX + s * (2.9 + i * 0.6), 6.5, 1.0], hierro);
  caja([5.4, 0.06, 0.06], [FX + s * 5.3, 6.5, 1.9], hierro); caja([5.4, 0.06, 0.06], [FX + s * 5.3, 6.5, 0.3], hierro); }
const hojas = [-1, 1].map(s => { const g = new THREE.Group(); gFab.add(g); g.position.set(FX + s * 2.2, 6.5, 0);
  for (let i = 0; i < 5; i++) caja([0.05, 0.05, 2.4], [-s * (0.2 + i * 0.4), 0, 1.25], hierro, [0, 0, 0], g);
  for (const z of [0.4, 1.3, 2.3]) caja([2.0, 0.05, 0.06], [-s * 1.0, 0, z], hierro, [0, 0, 0], g); return g; });
const cerrado = new THREE.Group(); gFab.add(cerrado); caja([1.3, 0.03, 0.5], [0, 0, 0], papel, [0, 0, 0], cerrado); texto('CERRADO', 0.2, '#b5231d', { padre: cerrado }).position.set(0, -0.02, 0);
cerrado.position.set(FX, 6.42, 1.45);
const cadena = cil(0.025, 0.7, [FX, 6.4, 1.1], hierro, 8); cadena.rotation.y = Math.PI / 2;
// el calendario de la huelga, en el pilar
const CAL = V3(FX - 2.4, 6.28, 2.3); caja([0.55, 0.03, 0.66], [CAL.x, CAL.y, CAL.z], papel); caja([0.55, 0.03, 0.14], [CAL.x, CAL.y - 0.01, CAL.z + 0.27], toon([0.7, 0.12, 0.1], 0.6));
texto('DÍA', 0.07, '#fff', { padre: gFab }).position.set(CAL.x, CAL.y - 0.03, CAL.z + 0.27);
const DIAS = [1, 4, 8, 12, 16, 20, 24, 27].map(d => { const m = texto(String(d), 0.3, '#1d2a52', { padre: gFab }); m.position.set(CAL.x, CAL.y - 0.03, CAL.z - 0.06); return m; });
// el cajón del orador, la bandera del sindicato y el pliego
traer('wooden_crate_01', [FX - 1.6, 3.6, 0], 0.1);
const bandera = new THREE.Group(); gFab.add(bandera); caja([2.2, 0.03, 0.6], [0, 0, 0], papel, [0, 0, 0], bandera); texto('SINDICATO', 0.26, '#1d2a52', { padre: bandera }).position.set(0, -0.02, 0);
const palos = [0, 1].map(() => cil(0.025, 2.4, [0, 0, 0], maderaMed, 8, gFab));
const pliego = new THREE.Group(); gFab.add(pliego);
const pliegoPapel = caja([0.7, 0.012, 1.0], [0, 0, -0.5], papel, [0, 0, 0], pliego);
const LINEAS = [];
for (let i = 0; i < 9; i++) { const m = caja([0.5 - (i % 3) * 0.08, 0.005, 0.022], [-0.04, -0.01, -0.12 - i * 0.075], toon([0.35, 0.35, 0.4], 0.7), [0, 0, 0], pliego); LINEAS.push(m); }
const titPliego = texto('PLIEGO · 35 PUNTOS', 0.055, '#1d2a52', { padre: pliego }); titPliego.position.set(0, -0.012, -0.05);
const ultimo = texto('35. MÁS RESPETO', 0.055, '#b5231d', { padre: pliego }); ultimo.position.set(0, -0.012, -0.86);
const mesaFirma = new THREE.Group(); gFab.add(mesaFirma); mesaFirma.position.set(FX + 2.6, 3.4, 0);
caja([1.2, 0.7, 0.06], [0, 0, 0.8], maderaMed, [0, 0, 0], mesaFirma); for (const [dx, dy] of [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]]) caja([0.05, 0.05, 0.8], [dx, dy, 0.4], maderaOsc, [0, 0, 0], mesaFirma);
caja([0.5, 0.35, 0.012], [0.1, 0, 0.84], papel, [0, 0, 0], mesaFirma);
const tilde = texto('✔ ACEPTADO', 0.09, '#1d6a2a', { padre: gFab }); tilde.position.set(FX + 2.7, 3.2, 0.9);
// las velas al pie del portón
const VELAS = [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((dx, i) => { const v = cil(0.035, 0.22 + (i % 2) * 0.06, [FX + dx, 5.9, 0.12], papel, 10); return { v, x: FX + dx, h: 0.24 + (i % 2) * 0.06, m: figura(llamaTex, [1, 1, 1], gFab) }; });
const boina = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon([0.16, 0.16, 0.20], 0.6)); boina.rotation.x = Math.PI / 2; boina.scale.set(1, 0.45, 1); gFab.add(boina);
boina.visible = false;
const polvo = Array.from({ length: 10 }, (_, i) => ({ m: figura(bolaTex, [0.75, 0.62, 0.48], gFab), f: i / 10 }));
for (const [x, y, a] of [[FX - 14, 9, 6], [FX + 13, 10, 6.5], [FX - 18, 16, 7], [FX + 17, 17, 7]]) arbol(x, y, a, VERDE, gFab);

// ============================== CONGRESO ==============================
const gCong = en(new THREE.Group()); mundo.add(gCong);
caja([60, 50, 0.2], [KX, 10, -0.1], adoquin);
caja([22, 6, 8], [KX, 14, 4], toon([0.62, 0.56, 0.48], 0.7)); caja([22.6, 6.6, 0.5], [KX, 14, 8.25], piedraCong);
for (let i = 0; i < 8; i++) { cil(0.35, 7.0, [KX - 5.25 + i * 1.5, 10.4, 4.1], piedraCong, 16); }
caja([12, 1.4, 0.5], [KX, 10.6, 7.85], piedraCong);
caja([12.6, 1.2, 1.4], [KX, 10.6, 8.8], piedraCong);
for (let i = 0; i < 5; i++) caja([12.5 - i * 0.4, 1.0, 0.22], [KX, 8.2 + i * 0.4, 0.11 + i * 0.22], piedraCong);
cil(3.2, 3.0, [KX, 15, 10], piedraCong, 32); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; cil(0.12, 2.6, [KX + 3.25 * Math.cos(a), 15 + 3.25 * Math.sin(a), 10], piedraCong, 8); }
const cupula = new THREE.Mesh(new THREE.SphereGeometry(3.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), cupulaMat); cupula.position.set(KX, 15, 11.5); cupula.castShadow = true; gCong.add(cupula);
cil(0.5, 1.4, [KX, 15, 15.3], cupulaMat, 16);
texto('CONGRESO', 0.55, '#3a2a1a', { padre: gCong }).position.set(KX, 9.83, 7.85);
for (const [x, y, a] of [[KX - 13, 7, 6], [KX + 13, 7, 6.5], [KX - 16, 12, 7], [KX + 16, 12, 7]]) arbol(x, y, a, VERDE, gCong);
for (const x of [KX - 7, KX + 7]) traer('modular_electricity_poles', [x, 5.5, 0.1], rad(90));
const fichaLey = ficha(gCong, 0.6, true), cruzLey = figura(cruzTex, [1, 1, 1], gCong);
const leyPapel = new THREE.Group(); gCong.add(leyPapel); caja([1.1, 0.02, 1.4], [0, 0, 0], papel, [0, 0, 0], leyPapel);
for (const [t, h, z, col] of [['LEY 11.278', 0.15, 0.5, '#1d2a52'], ['EL SUELDO SE', 0.085, 0.22, '#3a2a1a'], ['PAGA SOLO EN', 0.085, 0.08, '#3a2a1a'], ['MONEDA', 0.11, -0.12, '#b5231d'], ['NACIONAL', 0.11, -0.3, '#b5231d']])
  texto(t, h, col, { padre: leyPapel }).position.set(0, -0.02, z);
en(null);

// ============================== personajes ==============================
const pj = o => personaje({ manos: 'mano', calzado: 'bota', ...o });
const HACH = pj({ ropa: 'chaleco', sombrero: 'boina', extras: ['bigote'] });                         // el hachero, protagonista
const H2 = pj({ ropa: 'chaleco_marron', sombrero: 'pelo_negro', extras: ['barba_bigote_negra'] });
const H3 = pj({ ropa: 'campesino', sombrero: 'gorra_marron' });
const H4 = pj({ ropa: 'gris', sombrero: 'gorra_gris', extras: ['bigote'] });                          // obrero de la fábrica
const OBR = pj({ ropa: 'blusa_falda_marron', sombrero: 'panuelo_rojo', manos: 'mano_clara', calzado: 'zapato_marron' });
const NENA = pj({ ropa: 'blusa_falda', sombrero: 'panuelo_azul', manos: 'mano_clara', calzado: 'zapato_marron', escala: 0.5 });
const CAP = pj({ ropa: 'traje_marron', sombrero: 'canotier', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' });   // capataz
const ALM = pj({ ropa: 'bata', sombrero: 'pelo_gris', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' });          // almacenero
const PAT = pj({ ropa: 'traje', sombrero: 'galera', extras: ['barba_bigote_gris'], manos: 'mano_clara', calzado: 'zapato' }); // el directorio
const G1 = pj({ ropa: 'policia', sombrero: 'kepi', extras: ['bigote'], manos: 'mano_clara' }), G2 = pj({ ropa: 'policia', sombrero: 'kepi', manos: 'mano_clara' }), G3 = pj({ ropa: 'policia', sombrero: 'kepi', extras: ['bigote'], manos: 'mano_clara' });
const TODOS = [HACH, H2, H3, H4, OBR, NENA, CAP, ALM, PAT, G1, G2, G3];
const hachas = [hacha(mundo), hacha(mundo)];

// poses propias
const MUESTRA = [POSES.quieto[0], [[0.27, 1.02], [0.58, 0.92], [0.46, 1.24]]];                         // muestra algo en la mano derecha, a la altura del pecho
const DA = [POSES.quieto[0], [[0.27, 1.02], [0.62, 0.86], [0.86, 0.84]]];                                // estira la mano para dar
const GOLPE_A = [POSES.quieto[0], [[0.27, 1.02], [0.6, 1.2], [0.4, 1.62]]], GOLPE_B = [POSES.quieto[0], [[0.27, 1.02], [0.66, 0.84], [0.9, 0.62]]];
const PALO = mezclar(POSES.saludo, POSES.quieto, 0.15);

// ---------- cámara ----------
k.shots([
  // 0: la mesa de pago: el capataz le da la ficha (la cámara ya viaja)
  { t: 0, pos: [MX - 0.6, -1.9, 2.15], look: [MX + 0.05, 2.4, 1.45], des: 0.45 },
  { t: 1.2, pos: [MX + 0.1, -0.9, 2.05], look: [MX + 0.0, 2.3, 1.45], des: 0.5, glide: true },
  { t: fichaT - 0.2, pos: [MX - 0.35, -0.9, 1.95], look: [MX - 0.2, 2.0, 1.5], des: 0.6 },
  { t: carneT - 0.35, pos: [MX - 0.2, -0.75, 1.8], look: [MX - 0.15, 1.9, 1.55], foco: 2.7, des: 1.0 },
  // 1: el almacén de la compañía: el hachero va con la ficha
  { t: c[1], pos: [MX - 1.6, -2.6, 2.3], look: [MX + 0.2, 5.0, 2.0], des: 0.35 },
  { t: almac1T - 0.1, pos: [MX - 0.4, -0.6, 2.3], look: [MX + 0.6, 7.0, 2.3], des: 0.4, glide: true },
  // 2: el capataz se burla
  { t: c[2], pos: [MX + 0.8, -0.2, 2.15], look: [MX + 0.6, 2.6, 1.75], des: 0.55 },
  { t: todoT - 0.15, pos: [MX + 0.4, -1.6, 2.2], look: [MX + 0.3, 2.6, 1.7], des: 0.45 },
  // 3: el monte y los rollizos
  { t: c[3], pos: [MX - 4.6, -3.6, 2.3], look: [MX - 5.0, 3.0, 1.4], des: 0.35 },
  { t: quebT - 0.3, pos: [MX - 4.0, -0.6, 1.8], look: [MX - 4.2, 3.4, 0.9], des: 0.55 },
  // 4: dueña de los pueblos, del tren, del puerto y de la policía
  { t: c[4], pos: [MX + 9.0, -2.2, 2.3], look: [MX + 10.8, 5.5, 1.6], des: 0.35 },
  { t: trenT - 0.25, pos: [MX + 12.5, -1.0, 2.3], look: [MX + 13.0, VIA, 1.6], des: 0.35, glide: true },
  { t: puertoT - 0.2, pos: [MX + 19.0, -1.5, 2.8], look: [PUERTO.x + 1.5, PUERTO.y + 2.5, 1.5], des: 0.35, glide: true },
  { t: mantT - 0.3, pos: [MX + 2.3, -1.4, 2.15], look: [MX + 2.4, 3.3, 1.6], des: 0.45 },
  // 5: ALMACÉN adentro: precios y balanza
  { t: c[5], pos: [AX - 3.6, -0.6, 2.25], look: [PIZ.x + 0.2, PIZ.y, 2.0], cut: true, des: 0.6 },
  { t: balT - 0.3, pos: [AX + 0.9, 0.3, 1.9], look: [BAL.x, BAL.y, 1.3], des: 0.6 },
  { t: diezT - 0.1, pos: [DIAL.x - 0.05, DIAL.y - 1.25, DIAL.z + 0.05], look: [DIAL.x, DIAL.y, DIAL.z - 0.08], foco: 1.25, des: 2.2 },
  // 6: fichas de casino
  { t: c[6], pos: [AX - 0.3, -1.6, 2.15], look: [AX - 0.1, 3.3, 1.45], des: 0.45 },
  { t: bancaT - 0.15, pos: [AX - 0.6, 0.6, 1.75], look: [AX - 0.6, 3.4, 1.3], des: 0.6 },
  // 7: FÁBRICA: arman el sindicato
  { t: c[7], pos: [FX - 0.7, -4.4, 2.4], look: [FX - 0.6, 4.0, 2.0], cut: true, des: 0.35 },
  { t: sindT - 0.2, pos: [FX - 1.2, -1.4, 2.2], look: [FX - 1.2, 3.6, 2.2], des: 0.45 },
  // 8: paran todo: la chimenea se apaga; el pliego
  { t: c[8], pos: [FX - 0.5, -5.5, 2.2], look: [FX + 2.5, 10, 4.5], des: 0.3 },
  { t: reclT - 0.2, pos: [FX - 1.45, -1.3, 1.95], look: [FX - 1.55, 1.9, 1.55], des: 0.55 },
  { t: ultT - 0.1, pos: [FX - 1.6, 0.2, 1.3], look: [FX - 1.6, 1.9, 1.1], foco: 1.6, des: 1.6 },
  // 9: casi un mes; la compañía acepta
  { t: c[9], pos: [CAL.x - 0.35, 3.4, 2.1], look: [CAL.x - 0.45, CAL.y, 1.9], foco: 2.9, des: 0.9 },
  { t: aceptaT - 0.25, pos: [FX + 1.0, -2.6, 2.2], look: [FX + 1.2, 3.4, 1.6], des: 0.4 },
  // 10: cierra las fábricas
  { t: c[10], pos: [FX + 0.3, -2.0, 2.1], look: [FX, 6.5, 1.6], des: 0.4 },
  { t: milesT - 0.2, pos: [FX + 0.5, -3.4, 2.3], look: [FX + 0.2, 4.0, 1.7], des: 0.35 },
  // 11: 1921: los gendarmes
  { t: c[11], pos: [FX + 2.0, -4.6, 1.7], look: [FX + 2.0, 3.5, 1.9], des: 0.4 },
  { t: reprT - 0.25, pos: [FX - 0.2, -4.4, 2.3], look: [FX + 0.6, 3.5, 1.6], des: 0.35 },
  // 12: las velas
  { t: c[12], pos: [FX + 0.2, 0.6, 1.7], look: [FX + 0.2, 5.9, 0.9], des: 0.55 },
  { t: muertT - 0.2, pos: [FX + 0.15, 1.8, 1.4], look: [FX + 0.15, 5.9, 0.8], des: 0.7, glide: true },
  // 13: CONGRESO
  { t: c[13], pos: [KX - 2.4, -6.5, 2.4], look: [KX - 0.6, 10, 5.0], cut: true, des: 0.3 },
  { t: congT - 0.3, pos: [KX - 0.3, 0.8, 2.3], look: [KX - 0.1, 7.5, 2.4], des: 0.3, glide: true },
  // 14: la ley
  { t: c[14], pos: [KX, 3.0, 2.9], look: [KX, 7.6, 2.8], des: 0.4 },
  { t: prohT - 0.2, pos: [KX, 2.6, 2.9], look: [KX, 7.6, 2.8], des: 0.45 },
  // 15: MONTE: el sueldo, en moneda nacional
  { t: c[15], pos: [MX - 0.3, -2.6, 2.15], look: [MX + 0.1, 2.3, 1.45], cut: true, des: 0.45 },
  { t: nuncaT - 0.2, pos: [MX - 0.8, -3.4, 2.4], look: [MX + 1.0, 6.5, 2.0], des: 0.35 },
  // 16: la ley de hoy
  { t: c[16], pos: [MX - 0.05, -1.2, 1.9], look: [MX, 2.2, 1.3], des: 0.6 },
  // 17: tira la ficha
  { t: c[17] - 0.05, pos: [MX - 0.9, -2.1, 2.1], look: [MX - 0.9, 2.4, 1.35], des: 0.45 },
  { t: c[17] + 1.3, pos: [MX - 0.3, -1.6, 2.0], look: [MX - 0.3, 2.2, 1.45], des: 0.5, glide: true },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('Norte de Santa Fe · 1919', c[3] + 0.1, c[4] - 0.1, 62);
grande('¡35 RECLAMOS!', reclT - 0.05, ultT - 0.2, 74);
{ const o = tag({ text: 'Ley 11.278 · 1925', big: true, off: [540, 130], from: c[14] + 0.05, to: prohT + 0.7 }); o.el.style.fontSize = '70px'; }
tag({ text: 'Capataz', en: () => CAP.punto(0, 1.95), off: [150, -160], from: c[2] + 0.05, to: comp3T });
tag({ text: 'Almacén de la compañía', en: [ALMF.x, ALMF.y, 3.9], off: [-40, -170], from: almac1T - 0.1, to: c[2] - 0.15 });
tag({ text: 'Pueblo', en: [MX + 11, 5.5, 2.6], off: [0, -200], from: pueT - 0.1, to: trenT - 0.3 });
tag({ text: 'Tren', en: () => tren.localToWorld(V3(-1.8, 0, 2.6)), off: [0, -170], from: trenT, to: puertoT - 0.25 });
tag({ text: 'Puerto', en: [PUERTO.x + 2.8, PUERTO.y + 3, 3.2], off: [0, -170], from: puertoT, to: mantT - 0.35 });
tag({ text: 'Policía', en: () => G1.punto(0, 1.95), off: [-150, -160], from: poliT - 0.05, to: c[5] - 0.1 });
tag({ text: '10 kg', en: [BAL.x - 0.05, BAL.y - 0.1, BAL.z + 0.3], off: [-190, 120], from: diezT, to: c[6] - 0.1 });
tag({ text: 'Sindicato', en: () => bandera.localToWorld(V3(0, 0, 0.4)), off: [0, -140], from: sindT + 0.2, to: c[8] - 0.1 });
tag({ text: 'Gendarmería Volante', en: () => G2.punto(0, 1.95), off: [-60, -170], from: pagadaT - 0.2, to: c[12] - 0.15 });
tag({ text: 'Moneda nacional', en: () => billetes.localToWorld(V3(0, 0, 0)), off: [170, -230], from: monT, to: c[16] - 0.1 });

// ---------- sonidos ----------
sfx(fichaT, 'tap', 0.45); sfx(carneT - 0.03, 'riser_to', 0.45); sfx(carneT, 'clang', 0.35);
sfx(comp3T, 'pop', 0.35); sfx(quebT, 'thud', 0.45);
sfx(trenT, 'roll', 0.35); sfx(poliT, 'tap', 0.4);
sfx(subenT, 'pop', 0.4); sfx(sieteT - 0.03, 'riser_to', 0.55); sfx(sieteT, 'boom', 0.45);
sfx(bancaT, 'tap', 0.35); sfx(sindT, 'pop', 0.35);
sfx(paranT, 'hiss', 0.35); sfx(respT - 0.03, 'riser_to', 0.5); sfx(respT, 'boom', 0.4);
sfx(aceptaT, 'thud', 0.4); sfx(cierraT + 0.3, 'clang', 0.5);
sfx(reprT, 'thud', 0.45); sfx(congT, 'whoosh', 0.35);
sfx(prohT - 0.03, 'riser_to', 0.6); sfx(prohT, 'boom', 0.5);
sfx(monT, 'tap', 0.4); sfx(TIRA + 0.15, 'whoosh', 0.4); sfx(TIRA + 0.75, 'clang', 0.45); sfx(dejoT, 'pop', 0.35);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
const posarHacha = (h, P, pose, giro) => { const m = manoMundo(P, pose); h.visible = true; h.position.set(m.x, m.y - 0.04, m.z); h.rotation.set(0, giro, 0); };

function monte(t, on) {
  gMonte.visible = on;
  if (!on) { [fichaMano, fichaGrande, billetes, bolsa, bolsaSigno, ...monedas].forEach(m => { m.visible = false; }); brillo.forEach(b => { b.m.visible = false; }); astillas.forEach(a => { a.m.visible = false; }); humoTren.forEach(h => { h.m.visible = false; }); hachas.forEach(h => { h.visible = false; }); return; }
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  const final = t >= c[15];
  // el tren cruza en la frase 4; el barco se mece; la grúa gira
  const xt = t < c[4] ? MX - 40 : MX + 6 + (t - c[4]) * 5; tren.position.set(xt, VIA, 0);
  humoTren.forEach((h, i) => { const u = (t * 0.8 + h.f) % 1; ver(h.m, t > c[3], xt + 0.9 - 2.5 * u, VIA, 2.8 + 2.2 * u, 0.4 + 0.9 * u, 0.4 + 0.9 * u, 0.8 * (1 - u)); });
  barco.rotation.x = 0.02 * Math.sin(t * 1.4); brazo.rotation.z = 0.6 * Math.sin(t * 0.5);
  cartelMesa.visible = final;
  // ---- el hachero
  const recibe = t < c[1] || final;
  if (t < c[1]) {
    const mira = t > fichaT - 0.1;
    HACH.posar(vivo({ x: MX - 0.55, y: 2.0, cara: t > carneT - 0.1 ? 'enojado' : mira ? 'sorpresa' : 'normal', brazos: mezclar(DA, MUESTRA, prog(t, fichaT - 0.25, fichaT + 0.15)), inclina: -3, alto: hop(t, carneT - 0.05, 0.12) }, t, 0));
  } else if (t < c[3]) {
    if (t < c[2]) { const u = prog(t, c[1] + 0.1, comp1T + 0.3), w = camina(t, c[1] + 0.1, comp1T + 0.3, MX - 0.55, MX - 0.3, 2.0);
      HACH.posar(vivo({ ...w, y: lerp(2.0, 5.2, u), cara: t > comp1T ? 'enojado' : 'serio', brazos: u > 0 && u < 1 ? w.brazos : MUESTRA }, t, 0)); }
    else HACH.posar(vivo({ x: MX - 1.1, y: 2.6, cara: t > comp3T ? 'enojado' : 'serio', brazos: t > todoT ? 'jarras' : MUESTRA }, t, 0));
  } else if (t < c[4]) {
    const g = 0.5 + 0.5 * Math.sin((t - c[3]) * 7.5), pose = mezclar(GOLPE_A, GOLPE_B, g);
    HACH.posar(vivo({ x: TRONCO.x + 0.9, y: TRONCO.y - 0.2, cara: 'serio', brazos: pose, inclina: -6 * g }, t, 0)); posarHacha(hachas[0], HACH, pose, rad(-40 - 70 * g));
  } else if (final) {
    // cobra en plata, y al final tira la ficha
    const tira = t > TIRA, kp = prog(t, c[15] + 0.1, monT + 0.1), festeja = t > TIRA + 0.55;
    const br = festeja ? mezclar(ARRIBA, POSES.saludo, 0.5 + 0.5 * Math.sin(t * 5)) : tira ? mezclar(MUESTRA, GOLPE_A, prog(t, TIRA, TIRA + 0.25)) : mezclar(DA, MUESTRA, kp);
    HACH.posar(vivo({ x: MX - 0.55, y: 2.0, cara: festeja ? 'feliz' : t > c[16] ? 'sonrisa' : t > monT ? 'sorpresa' : 'normal', brazos: br, alto: hop(t, TIRA + 0.55, 0.2, 0.45) + (festeja ? 0.04 * Math.abs(Math.sin(t * 6)) : 0) }, t, 0));
  } else HACH.posar(oculto);
  if (!(t >= c[3] && t < c[4])) hachas[0].visible = false;
  // los otros hacheros (frase 3) cortan y cargan
  if (t >= c[3] - 0.3 && t < c[4]) {
    const g = 0.5 + 0.5 * Math.sin((t - c[3]) * 7.5 + 2.2), pose = mezclar(GOLPE_A, GOLPE_B, g);
    H2.posar(vivo({ x: PILA.x + 1.75, y: PILA.y - 1.0, cara: 'serio', brazos: pose, inclina: -6 * g }, t, 2)); posarHacha(hachas[1], H2, pose, rad(-40 - 70 * g));
    H3.posar(vivo({ ...camina(t, c[3] - 0.3, c[4], PILA.x - 4.2, PILA.x - 2.4, PILA.y + 1.6), cara: 'neutro', brazos: ARRIBA }, t, 3));
    // los golpes: astillas
    astillas.forEach((a, i) => { const u = ((t - c[3]) * 1.19 + i * 0.1) % 1; ver(a.m, u < 0.45, TRONCO.x + 0.15 + Math.cos(a.a) * a.v * u, TRONCO.y - 0.3, 0.55 + Math.sin(a.a) * a.v * 0.6 * u + 0.4 * u - 1.6 * u * u, 0.06); });
  } else { H2.posar(oculto); H3.posar(oculto); hachas[1].visible = false; astillas.forEach(a => { a.m.visible = false; }); }
  // un estibador carga rollizos en el puerto (frase 4)
  if (t >= puertoT - 0.4 && t < mantT - 0.2) H2.posar(vivo({ ...camina(t, puertoT - 0.4, mantT, MX + 18.8, MX + 20.4, 3.6), cara: 'serio', brazos: ARRIBA }, t, 2));
  // la obrera y la nena pasan frente a los ranchos (frase 4)
  if (t >= c[4] - 0.2 && t < puertoT + 0.7) {
    OBR.posar(vivo({ ...camina(t, c[4] - 0.2, puertoT + 0.6, MX + 11.2, MX + 13.6, 3.5), cara: 'normal' }, t, 4));
    NENA.posar(vivo({ ...camina(t, c[4] - 0.1, puertoT + 0.7, MX + 10.6, MX + 13.0, 3.3), cara: 'sonrisa' }, t, 5));
  }
  // ---- el capataz en la mesa
  const enMesa = t < c[3] || (t >= mantT - 0.4 && t < c[5]) || final;
  if (enMesa) {
    const rie = t > burlaT && t < c[3], paga = final && t < TIRA, bolsaT = t >= mantT - 0.4 && t < c[5];
    const br = t < c[1] ? mezclar(DA, POSES.quieto, prog(t, fichaT + 0.2, fichaT + 0.5)) : rie ? (t > comp3T ? POSES.abierto : habla(t, 1)) : bolsaT ? mezclar(POSES.quieto, POSES.senala, prog(t, mantT - 0.2, poliT)) : paga ? mezclar(POSES.quieto, DA, prog(t, c[15], monT)) : 'jarras';
    const cx = bolsaT ? MX + 2.0 : MESA.x, cy = bolsaT ? 3.3 : 2.65;
    CAP.posar(vivo({ x: cx, y: cy, cara: rie ? (t > plata3T ? 'feliz' : 'canchero') : t < c[1] ? 'canchero' : bolsaT ? 'canchero' : final ? (t > c[16] ? 'triste' : 'serio') : 'serio', brazos: br,
      alto: rie ? 0.06 * Math.abs(Math.sin(t * 12)) : 0, ladeo: rie ? 7 * Math.sin(t * 12) : 0 }, rie ? t * 0.3 : t, 6));
  } else CAP.posar(oculto);
  // ---- el vigilante recibe la bolsa
  if (t >= mantT - 0.5 && t < c[5]) {
    G1.posar(vivo({ x: MX + 3.3, y: 3.5, cara: t > poliT + 0.2 ? 'canchero' : 'serio', brazos: mezclar(POSES.quieto, SENALA_IZQ, prog(t, poliT - 0.2, poliT + 0.1)), alto: hop(t, poliT + 0.2, 0.1) }, t, 9));
    const a = manoMundo(CAP, POSES.senala), u = clamp01((t - mantT) / 0.55), e = u * u * (3 - 2 * u);
    const bx = lerp(a.x, MX + 3.0, e), bz = lerp(a.z, 1.0, e) + 0.5 * Math.sin(Math.PI * e);
    bolsa.visible = bolsaSigno.visible = t > mantT - 0.2; bolsa.position.set(bx, a.y - 0.1, bz); bolsaSigno.position.set(bx, a.y - 0.27, bz);
  } else { G1.posar(oculto); bolsa.visible = bolsaSigno.visible = false; }
  // ---- la ficha del gancho y del remate
  if (recibe) {
    const pose = t < c[1] ? mezclar(DA, MUESTRA, prog(t, fichaT - 0.25, fichaT + 0.15)) : null;
    if (t < c[1]) {
      const m = manoMundo(HACH, pose), capM = manoMundo(CAP, DA), u = clamp01((t - 0.0) / Math.max(fichaT - 0.3, 0.3));
      fichaMano.visible = true; fichaMano.position.set(lerp(capM.x, m.x, u), lerp(capM.y, m.y, u) - 0.08, lerp(capM.z, m.z, u) + 0.1 * Math.sin(Math.PI * u) + 0.05);
      fichaMano.rotation.set(0, t * 2.5 * (1 - u), 0);
      const kg = popIn(t, carneT - 0.45, c[1] - 0.05, 0.3); fichaGrande.visible = kg > 0.01;
      if (fichaGrande.visible) { fichaGrande.position.set(m.x + 0.3, m.y - 0.35, m.z + 0.02 + 0.03 * Math.sin(t * 3)); fichaGrande.scale.setScalar(0.85 * kg); fichaGrande.rotation.set(0, 0.08 * Math.sin(t * 2), 0); }
    } else {
      // final: en la mano izquierda la ficha, en la derecha la plata
      fichaGrande.visible = false;
      const izq = HACH.cuerpo.localToWorld(V3(-0.4, -0.04, 0.28)), loc = mundo.worldToLocal(izq);
      const tira = t > TIRA, u = clamp01((t - TIRA - 0.1) / 0.6);
      fichaMano.visible = t < TIRA + 1.4;
      if (!tira) fichaMano.position.set(loc.x, loc.y - 0.06, loc.z + 0.06);
      else { const e = u; fichaMano.position.set(lerp(loc.x, BARRIL.x, e), lerp(loc.y, BARRIL.y, e), lerp(loc.z, 0.5, e) + 1.3 * Math.sin(Math.PI * e) * (1 - 0.3 * e)); fichaMano.rotation.set(t * 14, 0, t * 9); }
      const pr = mezclar(DA, MUESTRA, prog(t, c[15] + 0.1, monT + 0.1)), cm = manoMundo(CAP, DA), hm = manoMundo(HACH, t > TIRA + 0.55 ? ARRIBA : pr);
      const ub = clamp01((t - c[15] - 0.1) / Math.max(monT - c[15], 0.3)); billetes.visible = true;
      billetes.position.set(lerp(cm.x, hm.x, ub), lerp(cm.y, hm.y, ub) - 0.08, lerp(cm.z, hm.z, ub) + 0.08); billetes.rotation.set(0, 0.2 * Math.sin(t * 3), 0);
      monedas.forEach((m, i) => { m.visible = true; m.position.set(MESA.x - 0.05 + i * 0.08, MESA.y - 0.15, 0.86 + 0.03 * Math.abs(Math.sin(t * 4 + i)) * (t < c[16] ? 1 : 0)); });
      brillo.forEach((b, i) => { const on = t > TIRA + 0.55; ver(b.m, on, hm.x + 0.3 * Math.cos(b.a + t * 2), hm.y - 0.1, hm.z + 0.3 * Math.sin(b.a + t * 2), 0.1 + 0.04 * Math.sin(t * 8 + i)); b.m.material.rotation = t * 3; });
    }
  } else { fichaMano.visible = fichaGrande.visible = billetes.visible = false; monedas.forEach(m => { m.visible = false; }); brillo.forEach(b => { b.m.visible = false; });
    if (t >= c[1] && t < c[3]) { const m = manoMundo(HACH, MUESTRA); fichaMano.visible = true; fichaMano.position.set(m.x, m.y - 0.08, m.z + 0.05); fichaMano.rotation.set(0, 0.3 * Math.sin(t * 2), 0); } }
  if (!final) { monedas.forEach(m => { m.visible = false; }); brillo.forEach(b => { b.m.visible = false; }); billetes.visible = false; }
}

function almacen(t, on) {
  gAlm.visible = on; if (!on) { cruzSolo.visible = false; carne.visible = false; return; }
  const sube = t > subenT - 0.1;
  PRECIOS.forEach(([a, b], i) => { const kk = back(lin(t, subenT - 0.1 + i * 0.25, subenT + 0.2 + i * 0.25)); a.visible = !(sube && kk > 0.5); b.visible = sube && kk > 0.5; b.scale.setScalar(Math.max(0.001, kk)); });
  // la balanza: 10 kg de carne en el plato y la aguja que marca 7
  const enPlato = t > balT - 0.6; carne.visible = enPlato;
  const caeK = back(lin(t, balT - 0.6, balT - 0.2)); carne.position.set(BAL.x - 0.05, BAL.y - 0.02, BAL.z + 0.2 + (1 - caeK) * 0.4);
  const kgA = !enPlato ? 0 : t < sieteT - 0.2 ? lerp(0, 7, prog(t, balT - 0.25, balT + 0.4)) + 0.25 * Math.sin(t * 9) * (1 - prog(t, balT + 0.4, diezT)) : 7 + 0.12 * Math.sin(t * 20) * Math.exp(-(t - sieteT) * 4);
  aguja.rotation.y = -angKg(kgA);
  platoBal.position.z = BAL.z + 0.12 - (enPlato ? 0.02 : 0);
  // fichas de casino que aparecen apiladas
  chips.forEach((m, i) => { const kk = t >= c[6] ? popIn(t, casT - 0.2 + i * 0.03, END + 9, 0.2) : 0; m.visible = kk > 0.01; m.scale.set(Math.max(kk, 0.001), Math.max(kk, 0.001), 1); });
  ver(cruzSolo, false, 0, 0, 0, 0);
  // personajes: el almacenero, el hachero, la obrera y la nena
  const canchero = t > bancaT - 0.2;
  ALM.posar(vivo({ x: AX + 0.6, y: 3.75, cara: t > sieteT ? 'canchero' : t >= c[6] ? (canchero ? 'feliz' : 'canchero') : 'sonrisa', brazos: t >= c[6] ? (canchero ? POSES.abierto : habla(t, 3)) : mezclar(POSES.quieto, ACERCA, prog(t, balT - 0.8, balT - 0.4)),
    alto: canchero ? 0.05 * Math.abs(Math.sin(t * 10)) : 0 }, t, 7));
  HACH.posar(vivo({ x: AX - 0.9, y: 2.15, cara: t > sieteT ? 'enojado' : t > subenT ? 'sorpresa' : 'serio', brazos: t > sieteT ? 'jarras' : t > subenT ? ENCOGE : MUESTRA, alto: hop(t, sieteT, 0.14) }, t, 0));
  const ox = t < balT - 0.5 ? AX - 2.9 : AX - 2.1, oy = t < balT - 0.5 ? 3.4 : 2.35;
  OBR.posar(vivo({ x: ox, y: oy, cara: t > subenT ? 'triste' : 'normal', brazos: t > subenT ? (t < balT - 0.5 ? mezclar(POSES.quieto, SENALA_IZQ, 0.9) : TAPA) : 'quieto' }, t, 4));
  NENA.posar(vivo({ x: ox - 0.65, y: oy - 0.1, cara: t > subenT ? 'triste' : 'normal', brazos: 'quieto' }, t, 5));
}

function fabrica(t, on) {
  gFab.visible = on;
  if (!on) { humo.forEach(h => { h.m.visible = false; }); VELAS.forEach(v => { v.m.visible = false; }); polvo.forEach(p => { p.m.visible = false; }); bandera.visible = pliego.visible = false; palos.forEach(p => { p.visible = false; }); return; }
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  // el humo de la chimenea: se apaga con la huelga, vuelve con el acuerdo, y con el cierre no hay más
  const fuego = t < paranT ? 1 : t < aceptaT ? 1 - prog(t, paranT, paranT + 1.2) : t < cierraT ? prog(t, aceptaT, aceptaT + 1) : 1 - prog(t, cierraT, cierraT + 1.0);
  humo.forEach((h, i) => { const u = (t * 0.25 + h.f) % 1; ver(h.m, fuego > 0.02, CHIM.x + 1.4 * u + 0.3 * Math.sin(u * 6 + i), CHIM.y, 16.3 + 6 * u, h.r * (0.7 + 1.6 * u), h.r * (0.7 + 1.6 * u), 0.75 * (1 - u) * fuego); });
  // el portón: abierto hasta el cierre
  const cierre = prog(t, cierraT, cierraT + 0.45);
  hojas.forEach((g, i) => { g.rotation.z = (i ? 1 : -1) * rad(80) * (1 - cierre); });
  cerrado.visible = cadena.visible = cierre > 0.95; if (cerrado.visible) cerrado.scale.setScalar(back(lin(t, cierraT + 0.45, cierraT + 0.75)));
  // calendario de la huelga
  const dIdx = Math.min(DIAS.length - 1, Math.floor(prog(t, c[9] - 0.1, mesT + 0.3) * DIAS.length));
  DIAS.forEach((m, i) => { m.visible = i === dIdx; });
  tilde.visible = t > aceptaT + 0.1 && t < c[10]; if (tilde.visible) tilde.scale.setScalar(back(lin(t, aceptaT + 0.1, aceptaT + 0.4)));
  // velas
  VELAS.forEach((v, i) => { const kk = t >= c[12] ? popIn(t, c[12] - 0.2 + i * 0.22, END + 9, 0.25) : 0; v.v.visible = kk > 0.01; v.v.scale.set(1, 1, Math.max(kk, 0.001));
    llamaEn(v.m, t, v.x, 5.9, 0.12 + v.h, kk > 0.5 ? 0.09 : 0, i); });
  boina.visible = false;
  // ---- la gente
  const g3 = t >= c[11], g4 = t >= c[12];
  const huelga = t >= c[8] && t < c[10], cerr = t >= c[10] && t < c[11];
  // el orador sobre el cajón (frase 7) y después con el pliego
  if (t < c[10]) {
    const pliegoOn = t > reclT - 0.4 && t < c[9];
    const brH = pliegoOn ? [[[-0.27, 1.02], [-0.44, 1.0], [-0.12, 1.2]], [[0.27, 1.02], [0.44, 1.0], [0.12, 1.2]]] : t > sindT ? ARRIBA : habla(t, 0);
    HACH.posar(vivo({ x: FX - 1.6, y: t < c[8] ? 3.6 : 1.9, alto: t < c[8] ? 0.62 + hop(t, sindT, 0.15) : 0, cara: t > aceptaT ? 'feliz' : t > respT ? 'serio' : t > sindT ? 'feliz' : 'serio', brazos: t > aceptaT ? ARRIBA : brH }, t, 0));
    pliego.visible = pliegoOn;
    if (pliegoOn) { const m = manoMundo(HACH, brH), kk = back(lin(t, reclT - 0.4, reclT)); pliego.position.set(FX - 1.6, m.y - 0.25, m.z + 0.2); pliego.scale.set(kk, 1, 1);
      const largo = prog(t, reclT - 0.2, ultT); pliegoPapel.scale.z = 0.2 + 0.8 * largo; pliegoPapel.position.z = -0.5 * (0.2 + 0.8 * largo);
      LINEAS.forEach((l, i) => { l.visible = largo > (i + 1) / 10; }); ultimo.visible = largo > 0.97; }
  } else { HACH.posar(t < c[11] ? vivo({ ...camina(t, milesT - 0.3, c[11] + 0.6, FX - 1.2, FX - 4.5, 3.4), cara: 'triste' }, t, 0) : oculto); pliego.visible = false; }
  // la gente que escucha, para y festeja; con el cierre se van; en 1921 retroceden
  const gente = [[H2, -0.9, 2.5, 2], [H4, 0.3, 2.55, 8], [OBR, 1.2, 2.3, 4], [H3, -2.7, 2.6, 3]];
  gente.forEach(([P, dx, y, f], i) => {
    if (t >= c[12]) { if (P === OBR) OBR.posar(vivo({ x: FX + 0.8, y: 5.3, cara: 'triste', brazos: ACERCA, inclina: 8 }, t * 0.5, f)); else P.posar(oculto); return; }
    if (g3) { const u = prog(t, c[11] + 0.3, c[12]); P.posar(vivo({ x: FX + dx - 1.8 * u, y: y - 0.6 * u, cara: 'sorpresa', brazos: P === OBR ? TAPA : ENCOGE }, t, f)); return; }
    if (cerr) { const t0 = milesT - 0.4 + i * 0.15; P.posar(vivo({ ...camina(t, t0, c[11] + 0.6, FX + dx, FX + dx - 2.6, y), cara: 'triste' }, t, f)); return; }
    if (P === H3 && t >= c[9] - 0.2 && t < aceptaT) { P.posar(vivo({ x: FX - 3.25, y: 5.9, cara: "serio", brazos: "jarras", ladeo: 10 }, t, f)); return; }
    const fest = t > aceptaT; P.posar(vivo({ x: FX + dx, y, cara: fest ? 'feliz' : t > paranT ? 'serio' : t > sindT ? 'sonrisa' : 'normal', brazos: fest ? ARRIBA : t > sindT && t < c[8] ? mezclar(POSES.quieto, ARRIBA, 0.6) : i === 1 && huelga ? PALO : 'jarras', alto: hop(t, fest ? aceptaT + i * 0.08 : sindT + i * 0.1, 0.16) }, t, f));
  });
  // la bandera del sindicato entre H2 y H4 (frases 7-9)
  const banOn = t >= sindT - 0.2 && t < c[10];
  if (banOn) { const h1 = manoMundo(H2, PALO), h2 = manoMundo(H4, PALO);
    H2.posar(vivo({ x: FX - 0.9, y: 2.5, cara: t > aceptaT ? 'feliz' : 'serio', brazos: PALO }, t, 2)); H4.posar(vivo({ x: FX + 0.3, y: 2.55, cara: t > aceptaT ? 'feliz' : 'serio', brazos: PALO }, t, 8));
    palos.forEach((p, i) => { const h = i ? h2 : h1; p.visible = true; p.position.set(h.x, h.y + 0.05, h.z + 0.4); });
    bandera.visible = true; bandera.position.set((h1.x + h2.x) / 2, h1.y + 0.05, (h1.z + h2.z) / 2 + 1.15); bandera.scale.setScalar(back(lin(t, sindT - 0.2, sindT + 0.15))); bandera.rotation.y = 0.04 * Math.sin(t * 2.5);
  } else { bandera.visible = false; palos.forEach(p => { p.visible = false; }); }
  // el directorio firma
  if (t > c[9] + 0.3 && t < c[10]) PAT.posar(vivo({ x: FX + 2.6, y: 3.95, cara: t > aceptaT ? 'serio' : 'enojado', brazos: t > aceptaT - 0.2 ? mezclar(POSES.quieto, ACERCA, 0.9) : 'jarras' }, t, 10));
  else PAT.posar(oculto);
  mesaFirma.visible = t > c[9] && t < c[10];
  // 1921: los gendarmes avanzan desde la derecha (sin armas en cuadro, sin muertos)
  [G1, G2, G3].forEach((G, i) => { if (!g3 || g4) return G.posar(oculto); const t0 = c[11] - 0.4 + i * 0.15;
    G.posar(vivo({ ...camina(t, t0, reprT + 0.5, FX + 7 + i * 0.9, FX + 2.4 + i * 0.95, 3.0 + (i % 2) * 0.5), cara: 'enojado', brazos: t > reprT ? 'jarras' : undefined }, t, 11 + i)); });
  polvo.forEach((p, i) => { const u = ((t - c[11]) * 0.6 + p.f) % 1; ver(p.m, g3 && !g4, FX + 2.0 + 3.5 * p.f, 3.2 + 0.4 * Math.sin(i), 0.2 + 0.6 * u, 0.5 + 0.8 * u, 0.4 + 0.6 * u, 0.5 * (1 - u)); });
  NENA.posar(g4 ? vivo({ x: FX + 0.1, y: 5.25, cara: 'triste', brazos: ACERCA }, t * 0.5, 5) : oculto);
}

function congreso(t, on) {
  gCong.visible = on; if (!on) { cruzLey.visible = false; fichaLey.visible = false; leyPapel.visible = false; return; }
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  // la obrera sube con la ficha en alto; el hachero la acompaña
  const sube = prog(t, c[13] - 0.2, c[14] - 0.2);
  OBR.posar(vivo({ ...camina(t, c[13] - 0.2, c[14] - 0.3, KX - 1.8, KX - 0.7, 5.5), y: lerp(5.5, 7.6, sube), alto: 0.85 * prog(t, c[13] + 1.0, c[14] - 0.3) * 0.6, cara: t > prohT ? 'feliz' : 'serio', brazos: t > prohT ? ARRIBA : MUESTRA }, t, 4));
  HACH.posar(vivo({ ...camina(t, c[13] - 0.1, c[14] - 0.2, KX + 1.4, KX + 0.6, 5.6), y: lerp(5.6, 7.5, sube), alto: 0.85 * prog(t, c[13] + 1.0, c[14] - 0.2) * 0.6, cara: t > prohT ? 'feliz' : 'serio', brazos: t > prohT ? ARRIBA : 'quieto' }, t, 0));
  NENA.posar(oculto);
  // la ficha gigante y la cruz; después, la ley
  const kf = popIn(t, fichasT - 0.2, prohT + 0.9, 0.3); fichaLey.visible = kf > 0.01;
  if (fichaLey.visible) { fichaLey.position.set(KX, 6.4, 4.0 + 0.05 * Math.sin(t * 2)); fichaLey.scale.setScalar(kf); fichaLey.rotation.set(0, 0.1 * Math.sin(t * 1.5), 0); }
  ver(cruzLey, t > prohT - 0.05 && t < prohT + 0.9, KX, 6.3, 4.0, 1.6 * popIn(t, prohT - 0.05, prohT + 0.9, 0.2));
  const kl = t > prohT + 0.75 ? back(lin(t, prohT + 0.75, prohT + 1.05)) : 0; leyPapel.visible = kl > 0.01;
  if (leyPapel.visible) { leyPapel.position.set(KX, 6.4, 3.7 + 0.04 * Math.sin(t * 2)); leyPapel.scale.setScalar(1.1 * kl); leyPapel.rotation.y = 0.05 * Math.sin(t * 1.7); }
}

k.run(t => {
  const x = camera.position.x;
  const enM = Math.abs(x - MX) < 30, enA = Math.abs(x - AX) < 30, enF = Math.abs(x - FX) < 30, enK = Math.abs(x - KX) < 30;
  TODOS.forEach(P => P.posar(oculto));
  monte(t, enM); almacen(t, enA); fabrica(t, enF); congreso(t, enK);
});
