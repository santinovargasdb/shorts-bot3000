// "Le cayó un CABLE eléctrico sobre el auto… y lo único que podía matarlo era bajarse" (faceless, lote l2d-1).
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Decorados, lado a lado en x:
//   CALLE (0): el auto (azul) con el cable encima, la panadería de ladrillo a la derecha, casas a la izquierda.
//              El conductor (remera naranja) y el vecino (traje y bombín). Los anillos de voltaje en el empedrado.
//   CHARCO (60): un patio con un charco; un chico tira una piedra y se ven las ondas.
import * as THREE from 'three';
import { montar, rad, POSES, PIERNAS, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, relleno, back, popIn, hop, settle, vivo, camina, ARRIBA, TAPA, OIDOS, ENCOGE, SENALA_IZQ } from '/lib/look2d_kit.js';

const k = await montar('cablecaido');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(23), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PX = 60;                                        // patio del charco
const CX = -0.8, CY = 3.0;                            // el auto, ya frenado
const E = V(-2.8, -0.1, 0.04);                        // la punta del cable en el suelo

// ---------- tiempos ----------
const CAE = 0.95;
const unicoT = at('unico'), bajarseT = at('bajarse');
const afueraT = at('afuera', c[1]);
const bajeT = at('baje', c[2]), siT = at('si', bajeT + 0.5);
const cargadoT = at('cargado', c[3]);
const pieT = at('pie', c[4]), soltarT = at('soltar', c[4]), pasaT = at('pasa', c[4]);
const llamaT = at('llama', c[5]);
const humoT = at('humo', c[6]), motorT = at('motor', c[6]);
const salirT = at('salir', c[7]), sueloT = at('suelo', c[7]), electrT = at('electrificado', c[7]);
const ondasT = at('ondas', c[8]);
const debilT = at('debil', c[9]);
const cadaT = at('cada', c[10]);
const subeT = at('sube', c[11]), bajaT = at('baja', c[11]);
const saltaT = at('salta', c[12]), juntosT = at('pies', c[12]), tocarT = at('tocar', c[12]);
const pegadosT = at('siempre', c[13]), levT = at('levantarlos', c[13]);
const hastaT = at('hasta', c[14]);
const retroT = at('retrocede', c[15]);
const pasoT = at('lo', c[16] + 1.0);
const SPLASH = ondasT - 0.2, TIRA = SPLASH - 0.7;
const ZAP1 = pasaT, ZAP2 = bajaT + 0.05, ANILLOS = sueloT - 0.1, ATERRIZA = saltaT + 0.5;
const A0 = c[13] + 0.15, A1 = hastaT + 0.9;            // el arrastre de pies

// ---------- materiales ----------
const [adoquin, vereda, ladrillo, chapa, tablas, revoque0, revoque1, revoque2, revoqueSol, revoquePatio, muroPatio] = await Promise.all([
  L.pbr('cobblestone_01', 0.8), L.pbr('asphalt_02', 0.25, [1.05, 1.0, 0.95]), L.pbr('brick_wall_001', 0.3, [1.7, 1.45, 1.3]),
  L.pbr('corrugated_iron', 0.3, [0.75, 0.68, 0.62]), L.pbr('brown_planks_05', 0.4),
  L.pbr('beige_wall_001', 0.25, [1.9, 1.6, 1.15]), L.pbr('beige_wall_001', 0.25, [1.3, 1.6, 1.5]), L.pbr('beige_wall_001', 0.25, [1.9, 1.3, 1.1]),
  L.pbr('beige_wall_001', 0.25, [1.0, 0.90, 0.70]), L.pbr('beige_wall_001', 0.25, [1.7, 1.5, 1.2]), L.pbr('brick_wall_001', 0.3, [1.15, 1.05, 0.95])]);
const revoque = [revoque0, revoque1, revoque2];
const marco = liso([0.10, 0.16, 0.14], 0.5), vidrio = liso([0.03, 0.04, 0.05], 0.06, [0.55, 0.80, 1.0], 0.35), hierro = liso([0.05, 0.05, 0.05], 0.4);
const negro = toon([0.08, 0.08, 0.10], 0.7), gris = toon([0.62, 0.65, 0.70], 0.7), blanco = toon([0.96, 0.96, 0.94], 0.8);
const autoMat = toon([0.10, 0.42, 0.88], 0.72), autoOsc = toon([0.06, 0.26, 0.62], 0.72), interior = toon([0.10, 0.11, 0.16], 0.8), asiento = toon([0.30, 0.32, 0.40], 0.75);
const cromo = toon([0.82, 0.84, 0.88], 0.62), vidrioL = toon([0.17, 0.27, 0.40], 0.8), brillo = toon([0.62, 0.78, 0.92], 0.9);
const rcaja = (s, loc, mat, r, padre = gAuto) => { const m = new THREE.Mesh(new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(r, ...s.map(v => v / 2 - 0.001))), mat);
  m.castShadow = m.receiveShadow = true; m.position.set(...loc); padre.add(m); return m; };
const faro = plano([1.0, 0.93, 0.55]), rojoT = toon([0.86, 0.16, 0.12], 0.72), crema = toon([0.96, 0.90, 0.72], 0.82), cableMat = liso([0.02, 0.02, 0.02], 0.6);
await Promise.all([L.cargarPiezas(),
  L.cargarObjetos(['Barrel_01', 'wooden_crate_01', 'metal_trash_can', 'fire_hydrant', 'hand_truck', 'modular_electricity_poles', 'industrial_wall_lamp', 'wooden_bucket_01'])]);

const { bolaTex, llamaTex, chispaTex, figura, ver, llamaEn, manoMundo } = efectos(L);
const { ventana, arbol, HOJA, copas } = decorado(L, { marco, vidrio, repisa: ladrillo });
const bola = (mat, loc, r, padre) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat); m.position.set(...loc); padre.add(m); return m; };
const anilloMat = col => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(...col), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });

// ============================== CALLE ==============================
const gCalle = en(new THREE.Group()); mundo.add(gCalle);
caja([10, 52, 0.2], [0, 4, -0.1], adoquin);
for (const x of [-6.1, 6.1]) caja([2.2, 52, 0.28], [x, 4, 0.04], vereda);
for (const x of [-4.96, 4.96]) caja([0.12, 52, 0.3], [x, 4, 0.04], vereda);
// derecha: la panadería de ladrillo (le da el sol) y, más acá, una casa revocada
caja([6, 34, 8.5], [10.2, 8, 4.25], ladrillo); caja([6.4, 34.4, 0.5], [10.2, 8, 8.7], ladrillo);
caja([6, 13, 6.2], [10.2, -15.5, 3.1], revoqueSol); caja([6.4, 13.4, 0.4], [10.2, -15.5, 6.3], ladrillo); caja([0.2, 13, 0.7], [7.15, -15.5, 0.35], ladrillo);
for (let i = 0; i < 8; i++) { const y = -7 + i * 4.2; if (Math.abs(y - 4.5) > 2) ventana(7.17, y, 2.7, 1.6, 2.0, 1); ventana(7.17, y, 6.1, 1.6, 1.9, 1); }
for (const y of [-19, -15.5, -12]) ventana(7.17, y, 3.0, 1.4, 1.9, 1);
caja([0.15, 1.5, 2.7], [7.14, 4.5, 1.5], tablas); caja([0.2, 1.9, 0.2], [7.12, 4.5, 2.95], marco);
caja([1.5, 3.8, 0.08], [6.5, 4.5, 3.3], rojoT, [0, rad(16), 0]); for (const dy of [-1.2, 0, 1.2]) caja([1.52, 0.5, 0.09], [6.5, 4.5 + dy, 3.3], crema, [0, rad(16), 0]);
caja([0.12, 5.0, 1.0], [7.13, 4.5, 4.45], crema);
const letrero = texto('PANADERÍA', 0.5, '#b5231d'); letrero.position.set(7.05, 4.5, 4.45); letrero.rotation.z = rad(-90);
for (const y of [-3, 11, 19]) traer('industrial_wall_lamp', [7.05, y, 4.9], rad(-90));
traer('Barrel_01', [6.5, 6.6, 0.18], 0.4); traer('wooden_crate_01', [6.5, 2.4, 0.18], 0.2); traer('wooden_crate_01', [6.55, 2.4, 0.95], 0.6, 0.85); traer('wooden_bucket_01', [6.4, 7.6, 0.18], 0.3);
traer('metal_trash_can', [5.8, -4.5, 0.18], 0.3); traer('hand_truck', [6.3, 9.5, 0.18], 2.6); traer('Barrel_01', [6.5, -9.4, 0.18], 1.1);
// izquierda: casas de colores con ventanas y flores
const FLOR = [[0.95, 0.15, 0.25], [0.98, 0.85, 0.15], [0.95, 0.45, 0.70]].map(x => toon(x, 0.85)), hojaVerde = toon([0.25, 0.55, 0.15], 0.75);
for (let i = 0; i < 7; i++) {
  const h = entre(4.6, 6.2), y = -14 + i * 6.2;
  caja([4, 6.0, h], [-9.2, y, h / 2], revoque[i % 3]); caja([4.4, 6.4, 0.25], [-9.2, y, h + 0.1], ladrillo); caja([4.2, 6.2, 0.6], [-9.2, y, 0.3], ladrillo);
  ventana(-7.17, y - 1.6, 2.8, 1.1, 1.5, -1); ventana(-7.17, y + 1.6, 2.8, 1.1, 1.5, -1);
  caja([0.15, 1.2, 2.3], [-7.15, y, 1.4], tablas); caja([0.5, 1.5, 0.15], [-7.0, y, 2.7], chapa);
  for (const dy of [-1.6, 1.6]) { caja([0.3, 1.0, 0.25], [-7.0, y + dy, 1.85], tablas);
    for (let j = 0; j < 6; j++) { bola(hojaVerde, [-6.9, y + dy - 0.4 + j * 0.16, 2.02], 0.09, gCalle); bola(FLOR[Math.floor(azar() * 3)], [-6.85, y + dy - 0.35 + j * 0.16, 2.12], 0.06, gCalle); } }
}
// el fondo de la calle
caja([22, 1.0, 5.6], [0, 31, 2.8], revoque1); caja([22.4, 1.4, 0.45], [0, 31, 5.7], ladrillo); caja([4.6, 0.2, 4.0], [0, 30.42, 2.0], tablas);
cil(0.9, 17, [-4.5, 35, 8.5], ladrillo); cil(1.05, 0.6, [-4.5, 35, 17], hierro);
for (const [x, y, a] of [[-6.3, 1.5, 5.6], [-6.4, 14.5, 6.2], [-6.2, 26, 5.0], [12.5, 28, 7.0], [-11.5, 30, 6.5], [5.9, 23, 5.4], [2.5, 40.0, 7.5], [-2.0, 42.0, 8.0], [8.0, 38.0, 6.5], [-7.5, 36.0, 7.0], [-6.3, -12, 5.5]]) arbol(x, y, a, HOJA, gCalle);
traer('fire_hydrant', [-5.5, 6.5, 0.18], 1.1); traer('metal_trash_can', [-5.6, -3.2, 0.18], 0.9); traer('wooden_crate_01', [-6.2, 11.2, 0.18], 0.5);
// postes y cables: el tramo de adelante perdió un cable (el que cae)
const POSTES = [-9, 9, 23], A = V(-6.0, 9, 8.4), Bp = V(-6.0, -9, 8.4);
for (const y of POSTES) traer('modular_electricity_poles', [-6.0, y, 0.18], rad(90));
// relleno (23-dic): veredas y paredes con más cosas, sin tapar puertas, ventanas, postes, árboles ni lo que ya estaba
const RL = await relleno(L, ['calle'], 5);
const VENT_D = Array.from({ length: 8 }, (_, i) => [7.2, -7 + i * 4.2, 1.1]), CASAS_I = Array.from({ length: 7 }, (_, i) => -14 + i * 6.2);
RL.fila('calle', [7.15, -21], [7.15, 28], { rot: rad(-90), z: 0.18, postes: 0, libre: [[7, 4.5, 1.6], [6.5, 2.4, 0.7], [6.5, 6.6, 0.6],
  [6.4, 7.6, 0.5], [5.8, -4.5, 0.6], [6.3, 9.5, 0.7], [6.5, -9.4, 0.6], [5.9, 23, 0.8]] });
RL.fila('calle', [-7.2, 28], [-7.2, -21], { rot: rad(90), z: 0.18, postes: 0, libre: [[-5.5, 6.5, 0.6], [-5.6, -3.2, 0.6], [-6.2, 11.2, 0.6],
  ...POSTES.map(y => [-6, y, 0.8]), ...[1.5, 14.5, 26, -12].map(y => [-6.3, y, 0.7]), ...CASAS_I.map(y => [-7.2, y, 0.8])] });
RL.pared('calle', [7.2, -21], [7.2, 28], { rot: rad(-90), libre: [...VENT_D, [7.2, 4.5, 2.6], ...[-3, 11, 19].map(y => [7.2, y, 0.5])] });
RL.pared('calle', [-7.2, 28], [-7.2, -21], { rot: rad(90), libre: CASAS_I.flatMap(y => [[-7.2, y - 1.6, 0.8], [-7.2, y, 0.7], [-7.2, y + 1.6, 0.8]]) });
// el fondo de la calle es lo que más se ve detrás de los personajes: cosas contra esa pared y en ella
RL.fila('calle', [-10, 30.5], [10, 30.5], { rot: 0, cada: [0.2, 0.9], prob: 0.95, postes: 0, libre: [[0, 30.5, 2.4], [-4.5, 30.5, 1.0]] });
RL.pared('calle', [-10, 30.5], [10, 30.5], { rot: 0, cada: [0.8, 2.2], prob: 0.95, libre: [[0, 30.5, 2.4]] });
RL.suelo([-4.9, -21, 4.9, 30.4]);
for (const x of [-6.1, 6.1]) RL.suelo([x - 1.0, -21, x + 1.0, 30], { z: 0.18, densidad: 1.5 });
// sobre el cordón (esto sí entra en cuadro en vertical): faroles cada ~7 m y alguna cosa suelta
RL.fila('calle', [5.05, -21], [5.05, 28], { rot: rad(90), z: 0.18, cada: [3, 7], prob: 0.6, postes: 7, libre: [[5, 4.5, 1.8], [5.8, -4.5, 0.7], [5.9, 23, 0.8]] });
RL.fila('calle', [-5.05, 28], [-5.05, -21], { rot: rad(-90), z: 0.18, cada: [3, 7], prob: 0.6, postes: 7, libre: [[-5.5, 6.5, 0.7], [-5.6, -3.2, 0.7], ...POSTES.map(y => [-6, y, 1.0])] });
for (const [x, y] of [[-2.2, -6], [2.6, 17]]) RL.poner('water_manhole_cover', [x, y, 0], 0, { escala: 1 });
for (const dz of [0, 0.35, 0.7]) { cable([-6.0, 9, 8.4 + dz], [-6.0, 23, 8.4 + dz]); if (dz) cable([-6.0, -9, 8.4 + dz], [-6.0, 9, 8.4 + dz]); }
const hebra = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.012, 0, 0, 0.012, 0, 0, 0, 0, 1], 3));
const pasto = new THREE.InstancedMesh(hebra, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 7000), o3 = new THREE.Object3D(), c3 = new THREE.Color();
for (let i = 0; i < 7000; i++) { o3.position.set((i % 2 ? 1 : -1) * 6.95 + entre(-0.17, 0.17), entre(-20, 28), 0.19); o3.rotation.set(entre(-0.35, 0.35), entre(-0.35, 0.35), entre(0, 6.28));
  o3.scale.set(1, 1, entre(0.10, 0.30)); o3.updateMatrix(); pasto.setMatrixAt(i, o3.matrix); pasto.setColorAt(i, c3.setRGB(entre(0.22, 0.40), entre(0.55, 0.80), entre(0.06, 0.14))); }
gCalle.add(pasto);
for (const x of [-6.95, 6.95]) caja([0.35, 48, 0.02], [x, 4, 0.19], toon([0.30, 0.62, 0.10], 0.6));
const COLS = [[0.95, 0.20, 0.15], [0.98, 0.78, 0.10], [0.15, 0.45, 0.85], [0.98, 0.98, 0.95], [0.20, 0.65, 0.30]].map(x => plano(x));
const banderinGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.2, 0, 0, 0.2, 0, 0, 0, 0, -0.42], 3)), banderines = [];
for (const [ya, yb, za, zb] of [[12.0, 14.0, 6.4, 6.9], [19.0, 21.0, 6.5, 6.8]]) { const punto = cable([-6.6, ya, za], [7.15, yb, zb], 0.8);
  for (let i = 1; i < 19; i++) { const m = new THREE.Mesh(banderinGeo, COLS[i % COLS.length]); m.position.copy(punto(i / 19)); m.castShadow = true; gCalle.add(m); banderines.push(m); } }

// ---- el auto (local: el frente mira a -y, hacia la cámara) ----
const gAuto = new THREE.Group(); gCalle.add(gAuto); en(gAuto);
rcaja([1.9, 4.0, 0.62], [0, 0, 0.69], autoMat, 0.2); rcaja([1.96, 4.06, 0.16], [0, 0, 0.42], autoOsc, 0.07);
for (const s of [-1, 1]) caja([0.02, 3.2, 0.07], [s * 0.955, -0.05, 0.86], blanco);                       // franja blanca del costado
for (const y of [-2.06, 2.06]) rcaja([2.02, 0.16, 0.18], [0, y, 0.44], cromo, 0.07);                    // paragolpes cromados
for (const s of [-1, 1]) { caja([0.32, 0.04, 0.14], [s * 0.7, 2.02, 0.8], rojoT); caja([0.36, 0.03, 0.18], [s * 0.7, 2.015, 0.8], negro); }   // luces de atrás
for (const s of [-1, 1]) { caja([2.0, 0.14, 0.2], [0, s * 2.03, 0.5], gris);
  for (const y of [-1.25, 1.25]) { const r = cil(0.38, 0.26, [s * 0.92, y, 0.38], negro, 20); r.rotation.y = Math.PI / 2; const t = cil(0.19, 0.28, [s * 0.92, y, 0.38], gris, 14); t.rotation.y = Math.PI / 2;
    caja([0.12, 1.0, 0.1], [s * 0.93, y, 0.82], autoOsc); } }
caja([0.95, 0.05, 0.24], [0, -2.01, 0.76], negro); for (let i = 0; i < 5; i++) caja([0.03, 0.06, 0.2], [-0.36 + i * 0.18, -2.02, 0.76], gris);
for (const s of [-1, 1]) { const f = cil(0.16, 0.06, [s * 0.68, -2.0, 0.8], faro, 16); f.rotation.x = Math.PI / 2; f.castShadow = false; const a = cil(0.19, 0.04, [s * 0.68, -1.99, 0.8], gris, 16); a.rotation.x = Math.PI / 2; }
caja([0.52, 0.03, 0.17], [0, -2.11, 0.5], blanco); const patente = texto('AB 123 CD', 0.085, '#181420', { padre: gAuto }); patente.position.set(0, -2.13, 0.5);
caja([1.5, 1.2, 0.03], [0, -1.35, 1.01], autoOsc);                                         // capó
// cabina: techo, parantes, luneta y costados oscuros; el parabrisas queda abierto para ver al conductor
rcaja([1.8, 2.34, 0.12], [0, 0.4, 1.95], autoMat, 0.05); rcaja([1.5, 2.0, 0.04], [0, 0.4, 2.0], autoOsc, 0.018);
for (const s of [-1, 1]) { for (const y of [-0.7, 0.4, 1.5]) caja([0.1, 0.1, 0.95], [s * 0.83, y, 1.47], autoMat); caja([0.03, 2.1, 0.9], [s * 0.86, 0.4, 1.47], vidrioL);
  for (const y of [-0.15, 0.95]) caja([0.02, 0.12, 0.7], [s * 0.88, y, 1.47], brillo, [0, rad(-30), 0]); caja([0.2, 0.08, 0.12], [s * 1.02, -0.72, 1.12], autoOsc); }
caja([1.74, 0.08, 0.95], [0, 1.5, 1.47], interior); caja([1.7, 0.1, 0.12], [0, -0.72, 1.03], interior);
for (const s of [-1, 1]) { caja([0.6, 0.14, 0.62], [s * 0.38, 0.2, 1.28], asiento); caja([0.34, 0.1, 0.24], [s * 0.38, 0.22, 1.7], asiento); }
const volante = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 22).rotateX(Math.PI / 2), negro); volante.position.set(0.36, -0.55, 1.08); gAuto.add(volante);
caja([0.03, 1.02, 1.4], [0.955, -0.14, 1.14], interior);                                    // el hueco de la puerta (queda tapado si está cerrada)
// la puerta del conductor: bisagra atrás, abre hacia afuera
const puerta = new THREE.Group(); puerta.position.set(0.985, 0.4, 0); gAuto.add(puerta);
caja([0.06, 1.06, 0.6], [0, -0.55, 0.70], autoMat, [0, 0, 0], puerta); caja([0.07, 1.06, 0.1], [0, -0.55, 0.44], autoOsc, [0, 0, 0], puerta);
caja([0.06, 0.08, 0.9], [0, -1.04, 1.45], autoMat, [0, 0, 0], puerta); caja([0.06, 1.06, 0.08], [0, -0.55, 1.88], autoMat, [0, 0, 0], puerta); caja([0.05, 0.2, 0.05], [0.04, -0.25, 0.86], gris, [0, 0, 0], puerta);
en(gCalle);
// el cable que cae: se dibuja de nuevo en cada cuadro mientras cae
const REST = [A, V(-4.2, 7.2, 4.6), V(-1.35, 4.3, 2.07), V(-1.0, 2.5, 2.07), V(-1.08, 2.05, 1.3), V(-1.2, 1.4, 1.06), V(-1.5, 0.92, 0.97), V(-1.95, 0.6, 0.25), V(-2.35, 0.3, 0.04), E];
const PRE = REST.map((p, i) => { const s = i / 9 * 0.82; return V(-6.0, lerp(9, -9, s), 8.4 - 2.4 * s * (1 - s)); });
const cableMesh = new THREE.Mesh(new THREE.BufferGeometry(), cableMat); cableMesh.castShadow = true; cableMesh.frustumCulled = false; gCalle.add(cableMesh);
let cableClave = null;
const TECHO = REST[2], CAPO = REST[6];
// chispas, humo y fuego del auto
const chispas = Array.from({ length: 10 }, () => figura(chispaTex, [1, 1, 1], gCalle));
const chispitas = Array.from({ length: 12 }, (_, i) => ({ m: figura(bolaTex, [3.0, 2.2, 0.5], gCalle), a: i * 0.55, v: entre(1.5, 3.4) }));
const SUPERF = [[-1.55, 2.0, 1.25], [0.05, 1.3, 0.95], [-0.75, 0.98, 0.72], [0.18, 2.6, 1.3], [-1.7, 3.2, 1.0], [0.2, 3.9, 0.85], [-0.3, 3.3, 2.1], [0.2, 1.6, 0.55]];
const humoCapo = Array.from({ length: 9 }, (_, i) => ({ m: figura(bolaTex, [0.17, 0.16, 0.18], gCalle), f: i / 9, dx: entre(-0.5, 0.5) }));
const llamasCapo = [-0.45, 0.05, 0.5].map((dx, i) => ({ m: figura(llamaTex, [1, 1, 1], gCalle), dx, f: i * 2.1 }));
// el pie que asoma por la puerta (gancho)
const gPie = new THREE.Group(); gCalle.add(gPie); cil(0.024, 0.8, [0, 0, 0.56], negro, 8, gPie); L.carta('zapato', gPie, [0.02, 0.10], [0.5, 0.3], -0.004); gPie.scale.setScalar(0.85);
// el teléfono
const telefono = caja([0.09, 0.03, 0.17], [0, 0, 0], negro);
// anillos de voltaje en el empedrado: rojo cerca del cable, azul lejos
const NA = 10, RAMPA = [[1.0, 0.10, 0.05], [1.0, 0.45, 0.05], [1.0, 0.85, 0.10], [0.45, 0.95, 0.25], [0.15, 0.75, 1.0]];
const colorAnillo = u => { const x = clamp01(u) * (RAMPA.length - 1), i = Math.min(Math.floor(x), RAMPA.length - 2), f = x - i; return RAMPA[i].map((v, j) => lerp(v, RAMPA[i + 1][j], f)); };
const anillos = Array.from({ length: NA }, (_, i) => { const r = 0.6 + i * 0.85, m = new THREE.Mesh(new THREE.RingGeometry(r - 0.09, r + 0.09, 96), anilloMat(colorAnillo(i / (NA - 1))));
  m.position.set(E.x, E.y, 0.025 + i * 0.001); m.renderOrder = 1; m.visible = false; gCalle.add(m); return m; });

// ============================== CHARCO ==============================
const gCharco = en(new THREE.Group()); mundo.add(gCharco);
caja([26, 26, 0.2], [PX, 2, -0.1], adoquin);
caja([0.6, 26, 5.2], [PX + 7, 2, 2.6], muroPatio); caja([1.0, 26.4, 0.3], [PX + 7, 2, 5.3], vereda);
for (const y of [-2, 2.5, 7]) ventana(PX + 6.67, y, 2.9, 1.3, 1.8, 1);
caja([0.15, 1.3, 2.5], [PX + 6.66, 0.2, 1.25], tablas);
caja([26, 0.6, 3.6], [PX, 9.5, 1.8], revoquePatio); caja([26.4, 1.0, 0.3], [PX, 9.5, 3.7], ladrillo);
for (const [x, a] of [[PX - 7, 6.0], [PX - 2.5, 7], [PX + 2.5, 6.5]]) arbol(x, 12.5, a, HOJA, gCharco);
arbol(PX - 5.5, 6.5, 5.2, [HOJA[0], HOJA[2], HOJA[3]], gCharco);
traer('Barrel_01', [PX + 5.9, 4.6, 0], 0.4); traer('wooden_bucket_01', [PX + 2.6, 3.4, 0], 0.7); traer('wooden_crate_01', [PX + 5.8, -2.0, 0], 0.3); traer('fire_hydrant', [PX - 4.2, 5.0, 0], 0.4);
traer('industrial_wall_lamp', [PX + 6.6, 4.8, 4.2], rad(-90));
caja([2.4, 0.5, 0.08], [PX - 3.0, 8.4, 0.55], tablas); caja([2.4, 0.08, 0.5], [PX - 3.0, 8.7, 0.95], tablas); for (const dx of [-1.0, 1.0]) caja([0.1, 0.45, 0.55], [PX - 3.0 + dx, 8.4, 0.27], hierro);
const CH = V(PX + 0.4, 1.5, 0.02), agua = liso([0.05, 0.16, 0.30], 0.08, [0.10, 0.30, 0.55], 0.25);
for (const [dx, dy, r] of [[0, 0, 1.55], [1.1, 0.5, 1.0], [-0.9, -0.5, 1.05], [0.3, -0.9, 0.9]]) { const m = cil(r, 0.02, [CH.x + dx, CH.y + dy, 0.006], agua, 40); m.castShadow = false; }
const ondas = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1.0, 64), anilloMat([1.6, 1.8, 2.0])); m.position.set(CH.x, CH.y, 0.03); m.renderOrder = 1; gCharco.add(m); return m; });
const piedra = bola(toon([0.55, 0.53, 0.50], 0.7), [0, 0, 0], 0.09, gCharco); piedra.castShadow = true;
const gotas = Array.from({ length: 9 }, (_, i) => ({ m: figura(bolaTex, [0.75, 0.92, 1.3], gCharco), a: i * 0.7, v: entre(1.2, 2.4) }));
en(null);

// ============================== personajes ==============================
const ROPA = { ropa: 'remera', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato' };
const P = personaje(ROPA), D2 = personaje(ROPA);                                             // el conductor, y "lo que pasaría si…"
const N = personaje({ ropa: 'traje', sombrero: 'bombin', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato_marron' });   // el vecino
const B = personaje({ ropa: 'buzo', sombrero: 'pelo_rubio', manos: 'mano_clara', calzado: 'zapato', escala: 0.62 });            // el chico del charco
const JUNTOS = [[[-0.10, 1.02], [-0.09, 0.58], [-0.075, 0.16]], [[0.10, 1.02], [0.09, 0.58], [0.075, 0.16]]];
const PASO_LARGO = [[[-0.14, 1.02], [-0.30, 0.60], [-0.50, 0.16]], [[0.14, 1.02], [0.30, 0.60], [0.50, 0.16]]];
const VOLANTE = [[[-0.27, 1.02], [-0.44, 0.88], [-0.20, 0.98]], [[0.27, 1.02], [0.44, 0.88], [0.20, 0.98]]];
const TELEFONO = [VOLANTE[0], [[0.27, 1.02], [0.66, 1.12], [0.56, 1.52]]];
const CRUZA = [[[-0.27, 1.02], [-0.50, 0.78], [-0.12, 0.84]], [[0.27, 1.02], [0.50, 0.78], [0.12, 0.84]]];
const TOCA = [[[-0.27, 1.02], [-0.62, 1.0], [-0.95, 1.05]], POSES.quieto[1]];
const TOCA_ZAP = [TOCA[0], ARRIBA[1]];
const SX = CX + 1.3, SY = CY - 0.25, SILL = 0.38;      // parado en el borde de la puerta
const LX = 1.75, LY = 2.4, FX = 1.5, FY = -7.2;        // donde aterriza y hasta dónde se aleja
const DX = 2.1, DY = 2.0;                              // el paso largo
const NX = 3.6, NY = 0.4;
// rayo que recorre el cuerpo: tubo amarillo pegado al personaje, que se dibuja de a poco
const rayoMat = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(3.2, 2.5, 0.3), fog: false });
function rayo(Pj, pts) { const fino = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 3; j++) { const u = j / 3, z = (i * 3 + j) % 2 ? 0.045 : -0.045;
    fino.push(new THREE.Vector3(lerp(pts[i][0], pts[i + 1][0], u) + (j ? z : 0), -0.035, lerp(pts[i][1], pts[i + 1][1], u) + (j ? z * 0.6 : 0))); }
  fino.push(new THREE.Vector3(pts[pts.length - 1][0], -0.035, pts[pts.length - 1][1]));
  const SEG = 48, m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fino, false, 'catmullrom', 0.1), SEG, 0.04, 6), rayoMat); m.visible = false; Pj.raiz.add(m);
  return (kk, t) => { m.visible = kk > 0.02 && Math.sin(t * 43) > -0.75; m.geometry.setDrawRange(0, Math.floor(clamp01(kk) * SEG) * 36); }; }
const rayoA = rayo(D2, [[-0.95, 2.0], [-0.62, 1.95], [-0.27, 1.97], [-0.2, 1.5], [-0.14, 1.02], [-0.16, 0.58], [-0.15, 0.1]]);
const rayoB = rayo(D2, [[-0.5, 0.1], [-0.3, 0.6], [-0.14, 1.02], [0.14, 1.02], [0.3, 0.6], [0.5, 0.1]]);

// ---------- por dónde anda el conductor al final ----------
const uArr = t => lin(t, A0, A1), px = t => lerp(LX, FX, uArr(t)), py = t => lerp(LY, FY, uArr(t));
const HX = CX + 0.36, HY = CY - 0.2, HZ = 1.5;         // la cabeza del conductor sentado

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [0.9, -5.6, 2.3], look: [-1.2, 4.5, 3.3], des: 0.3 },
  { t: 0.7, pos: [-0.1, -3.9, 2.2], look: [-0.9, 3.0, 2.0], des: 0.35 },
  { t: 1.55, pos: [HX + 0.4, -1.4, 1.95], look: [HX, HY, HZ - 0.1], des: 0.6 },
  { t: unicoT - 0.1, pos: [3.7, -1.9, 1.75], look: [0.3, 2.6, 1.05], des: 0.5 },
  { t: 3.75, pos: [3.0, -0.7, 1.1], look: [0.6, 2.7, 0.55] },
  { t: c[1], pos: [-1.5, -3.0, 0.6], look: [-2.6, 0.2, 0.25], foco: 3.2 },
  { t: 6.25, pos: [3.9, -7.2, 2.2], look: [1.0, 2.0, 1.7], des: 0.35 },
  { t: c[2], pos: [NX - 0.3, NY - 3.9, 2.15], look: [NX, NY, 1.9] },
  { t: bajeT, pos: [0.5, -0.5, 1.8], look: [HX, HY, HZ] },
  { t: siT - 0.05, pos: [0.7, -1.9, 1.45], look: [-1.0, 3.3, 2.25] },
  { t: c[3], pos: [-0.8, -4.3, 2.2], look: [-0.8, 3.0, 1.35], des: 0.4 },
  { t: cargadoT - 0.25, pos: [2.7, -0.3, 1.45], look: [0.15, 2.6, 1.0] },
  { t: c[4], pos: [3.3, -2.7, 2.2], look: [0.6, 2.7, 1.5], des: 0.4 },
  { t: soltarT - 0.3, pos: [1.7, -0.5, 2.1], look: [0.4, 2.7, 1.7] },
  { t: pasaT - 0.4, pos: [2.9, -3.3, 2.05], look: [0.85, 2.7, 1.25], des: 0.4 },
  { t: c[5], pos: [HX, -0.4, 1.7], look: [HX, HY, HZ] },
  { t: llamaT - 0.15, pos: [-2.7, -1.2, 1.9], look: [HX + 0.05, HY, 1.5] },
  { t: c[6], pos: [-0.1, -2.2, 1.25], look: [-0.8, 1.5, 1.3] },
  { t: humoT - 0.75, pos: [1.0, -4.8, 2.2], look: [-0.6, 2.6, 1.9], des: 0.4 },
  { t: c[7], pos: [-0.05, -0.2, 1.75], look: [HX, HY, HZ] },
  { t: salirT - 0.1, pos: [3.5, -1.9, 1.8], look: [0.4, 2.7, 1.05], des: 0.5 },
  { t: ANILLOS - 0.1, pos: [1.6, -9.8, 7.2], look: [-0.4, 1.4, 0.0], des: 0.3 },
  { t: c[8], pos: [PX - 3.4, -5.2, 2.2], look: [PX - 0.5, 1.8, 1.2], cut: true, des: 0.4 },
  { t: TIRA - 0.15, pos: [PX - 1.3, -2.9, 1.35], look: [PX + 0.3, 1.5, 0.35] },
  { t: SPLASH + 0.5, pos: [PX + 0.4, -1.9, 3.8], look: [PX + 0.4, 1.5, 0.0], glide: true },
  { t: c[9], pos: [-3.9, -4.4, 1.5], look: [-2.5, 0.2, 0.2], cut: true },
  { t: debilT - 0.3, pos: [2.7, -8.8, 5.6], look: [0.6, 0.6, 0.0], glide: true, des: 0.3 },
  { t: c[10], pos: [DX + 0.2, DY - 5.3, 1.55], look: [DX, DY, 0.95], des: 0.5 },
  { t: cadaT + 0.3, pos: [DX, DY - 2.2, 0.62], look: [DX, DY, 0.3], foco: 2.2, des: 1.3 },
  { t: c[11], pos: [DX, DY - 4.5, 1.6], look: [DX, DY, 0.95], des: 0.5 },
  { t: bajaT - 0.15, pos: [DX + 0.3, DY - 6.4, 2.2], look: [DX, DY, 1.45], des: 0.4 },
  { t: c[12], pos: [4.2, -2.9, 2.2], look: [0.95, 2.6, 1.6], des: 0.4 },
  { t: saltaT - 0.2, pos: [2.3, -5.2, 2.1], look: [1.1, 2.5, 1.45], des: 0.35 },
  { t: juntosT - 0.15, pos: [LX, LY - 1.3, 0.5], look: [LX, LY, 0.22], foco: 1.35, des: 1.6 },
  { t: tocarT - 0.2, pos: [1.1, -3.6, 2.1], look: [0.85, 2.5, 1.5], des: 0.4 },
  { t: c[13], pos: [px(A0) + 0.1, py(A0) - 1.3, 0.5], look: [px(A0), py(A0), 0.22], foco: 1.35, des: 1.6 },
  { t: pegadosT - 0.1, pos: [px(47.8) + 0.1, py(47.8) - 1.3, 0.5], look: [px(47.8), py(47.8), 0.22], foco: 1.35, des: 1.6, glide: true },
  { t: pegadosT, pos: [px(48) - 0.3, py(48) - 4.6, 2.15], look: [px(48), py(48), 1.6], des: 0.4 },
  { t: levT - 0.1, pos: [px(49.3) - 0.3, py(49.3) - 4.6, 2.15], look: [px(49.3), py(49.3), 1.6], des: 0.4, glide: true },
  { t: levT, pos: [px(49.6) + 2.0, py(49.6) - 6.5, 6.4], look: [px(49.6) - 0.5, py(49.6) + 1.0, 0.0], des: 0.3 },
  { t: c[14], pos: [px(50.3), py(50.3) - 3.3, 2.1], look: [px(50.3), py(50.3), 1.75] },
  { t: hastaT, pos: [px(hastaT), py(hastaT) - 3.3, 2.1], look: [px(hastaT), py(hastaT), 1.75], glide: true },
  { t: hastaT + 0.05, pos: [2.9, -15.0, 2.4], look: [0.9, -2.0, 1.7], des: 0.3 },
  { t: c[15], pos: [NX - 0.2, NY - 3.6, 2.15], look: [NX, NY, 1.9] },
  { t: retroT - 0.1, pos: [2.6, -12.6, 2.2], look: [2.6, -4.0, 1.5], des: 0.35 },
  { t: c[16], pos: [-0.4, -6.4, 2.2], look: [-1.0, 3.0, 2.3], des: 0.35 },
  { t: pasoT - 0.1, pos: [FX, FY - 1.3, 0.5], look: [FX, FY, 0.22], foco: 1.35, des: 1.6 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size, html) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px';
  if (html) { o.el.innerHTML = html; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '1000px'; o.el.style.lineHeight = '1.1'; } return o; };
grande('¡NO BAJAR!', unicoT, c[1] - 0.05, 84);
grande('SUELO ELECTRIFICADO', ANILLOS + 0.35, c[8] - 0.08, 74, 'SUELO<br>ELECTRIFICADO');
grande('10 METROS', hastaT + 0.15, c[15] - 0.08, 84);
tag({ text: 'Vecino', en: () => N.punto(0, 1.95), off: [250, -270], from: c[2] + 0.1, to: bajeT - 0.1 });
tag({ text: 'Cable con corriente', en: [TECHO.x, TECHO.y, TECHO.z], off: [120, -330], from: siT + 0.1, to: c[3] - 0.1 });
tag({ text: 'Si se baja…', en: () => D2.punto(0, 1.95), off: [150, -190], from: c[4] + 0.25, to: soltarT - 0.35 });
tag({ text: 'Auto + suelo', en: () => D2.punto(0, 1.0), off: [230, 60], from: pasaT - 0.2, to: c[5] - 0.1 });
tag({ text: 'Emergencias', en: [HX + 0.45, HY, 1.75], off: [-170, -300], from: llamaT + 0.05, to: c[6] - 0.1 });
tag({ text: 'Voltaje alto', en: [E.x, E.y, 0.1], off: [-60, -330], from: c[9] + 0.3, to: debilT - 0.35 });
tag({ text: 'Voltaje bajo', en: [E.x + 5.5, E.y - 4.2, 0.1], off: [80, -200], from: debilT + 0.1, to: c[10] - 0.1 });
tag({ text: 'Más voltaje', en: [DX - 0.43, DY, 0.15], off: [-30, -430], from: cadaT + 0.6, to: c[11] - 0.1 });
tag({ text: 'Menos voltaje', en: [DX + 0.43, DY, 0.15], off: [30, -250], from: cadaT + 0.9, to: c[11] - 0.1 });
tag({ text: 'Pies juntos', en: [LX, LY, 0.2], off: [0, -420], from: juntosT, to: tocarT - 0.25 });
tag({ text: 'Sin levantarlos', en: () => P.punto(0, 1.95), off: [190, -160], from: pegadosT + 0.5, to: levT - 0.15 });

// ---------- sonidos ----------
sfx(0.05, 'hiss', 0.35); sfx(CAE - 0.03, 'riser_to', 0.5); sfx(CAE, 'boom', 0.7); sfx(CAE + 0.05, 'clang', 0.7); sfx(1.3, 'hiss', 0.3);
sfx(3.45, 'tap', 0.5); sfx(4.32, 'puff', 0.6); sfx(c[1] + 0.2, 'hiss', 0.3); sfx(6.4, 'step', 0.4); sfx(6.8, 'step', 0.4); sfx(7.2, 'step', 0.4);
sfx(c[3] + 0.3, 'hiss', 0.4); sfx(cargadoT, 'clang', 0.5); sfx(pieT, 'step', 0.5); sfx(ZAP1 - 0.03, 'riser_to', 0.7); sfx(ZAP1, 'boom', 0.75); sfx(ZAP1 + 0.1, 'hiss', 0.5);
sfx(llamaT, 'tap', 0.5); sfx(motorT, 'puff', 0.6); sfx(humoT, 'hiss', 0.4); sfx(salirT, 'tap', 0.6); sfx(ANILLOS, 'riser', 0.5);
sfx(TIRA, 'puff', 0.3); sfx(SPLASH, 'splash', 0.7); sfx(c[9] + 0.1, 'hiss', 0.4); sfx(c[10] + 0.7, 'step', 0.5);
sfx(ZAP2 - 0.03, 'riser_to', 0.8); sfx(ZAP2, 'boom', 0.8); sfx(ZAP2 + 0.1, 'hiss', 0.5);
sfx(saltaT, 'puff', 0.5); sfx(ATERRIZA, 'thud', 0.7);
for (let t = A0 + 0.2; t < A1; t += 0.42) sfx(t, 'roll', 0.16);
sfx(c[15] + 0.2, 'pop', 0.3); sfx(c[16], 'hiss', 0.35); sfx(pasoT + 0.5, 'thud', 0.5);
k.destello(CAE, 0.45, '#fff9c9', 0.9); k.sacudir(CAE, 0.14, 0.8);
k.destello(ZAP1, 0.5, '#fff6a8', 0.95); k.sacudir(ZAP1, 0.1, 0.9);
k.destello(ZAP2, 0.5, '#fff6a8', 0.95); k.sacudir(ZAP2, 0.1, 0.9);

// ============================== línea de tiempo ==============================
const oculto = { visible: false }, tmp = new THREE.Vector3();
const chisp = (m, t, p, tam, f = 0, on = true) => { const s = Math.sin(t * 37 + f * 5); ver(m, on && s > -0.3, p.x, p.y, p.z, tam * (0.7 + 0.5 * Math.abs(Math.sin(t * 23 + f * 3)))); m.material.rotation = t * 9 + f; };
const andaY = (t, t0, t1, x, y0, y1) => { const u = lin(t, t0, t1), y = lerp(y0, y1, u), fase = Math.abs(y - y0) / 0.62;
  return u > 0 && u < 1 ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };
const arrastra = t => JUNTOS.map((p, i) => p.map((q, j) => [q[0] + (j === 2 ? 0.03 * Math.sin(t * 15 + i * Math.PI) : 0), q[1]]));

function calle(t, on) {
  gCalle.visible = on; if (!on) { [P, D2, N].forEach(p => p.posar(oculto)); return; }
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  banderines.forEach((m, i) => { m.rotation.y = 0.35 * Math.sin(t * 3.1 + i * 0.7); m.rotation.x = 0.12 * Math.sin(t * 2.3 + i); });

  // ---- el auto: llega y frena justo cuando le cae el cable ----
  const llega = lin(t, -0.5, 0.85), carY = CY + 6 * (1 - llega) ** 2, golpe = t > CAE ? 0.06 * Math.exp(-(t - CAE) * 5) * Math.cos((t - CAE) * 22) : 0;
  gAuto.position.set(CX, carY, -Math.abs(golpe)); gAuto.rotation.x = t < 0.85 ? -0.025 * llega : 0.02 * Math.exp(-(t - 0.85) * 6);
  const enF4 = t >= c[4] && t < c[5], enF10 = t >= c[10] && t < c[12], afuera = t >= c[12];
  const abre = Math.max(prog(t, 3.0, 3.4) * (1 - prog(t, 4.45, 4.8)) * 0.95, enF4 ? 1.3 : 0, back(lin(t, salirT, salirT + 0.4)) * 1.3);
  puerta.rotation.z = abre;

  // ---- el cable ----
  const kc = clamp01(((t + 1.1) / (CAE + 1.1)) ** 2), clave = t < 1.4 ? t : 'quieto';
  if (clave !== cableClave) { cableClave = clave; const late = t < 1.4 ? 0.25 * Math.exp(-Math.max(t - CAE, 0) * 5) * Math.sin(t * 20) : 0;
    const pts = REST.map((r, i) => { const p = PRE[i].clone().lerp(r, kc); p.x += (i / 9) * (2.2 * Math.sin(kc * Math.PI) + late); p.z += i > 1 && kc >= 1 ? Math.abs(late) * 0.5 : 0; return p; });
    cableMesh.geometry.dispose(); cableMesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5), 80, 0.05, 6);
    cableMesh.userData.punta = pts[9]; }
  const punta = cableMesh.userData.punta, cayo = t > CAE, f3 = t >= c[3] && t < c[4];
  chisp(chispas[0], t, cayo ? tmp.set(E.x, E.y - 0.05, 0.22) : punta, cayo ? 0.5 : 1.1, 0);
  chisp(chispas[1], t, tmp.set(TECHO.x, TECHO.y - 0.3, TECHO.z + 0.15), 0.55, 1, cayo);
  chisp(chispas[2], t, tmp.set(CAPO.x, CAPO.y - 0.1, CAPO.z + 0.12), 0.4, 2, cayo);
  chisp(chispas[3], t, tmp.set(A.x, A.y - 0.2, A.z), 0.9, 3, t < 1.6);
  SUPERF.slice(0, 6).forEach((s, i) => chisp(chispas[4 + i], t, tmp.set(s[0], s[1] - 0.12, s[2]), f3 ? 0.62 : 0.3, 4 + i, f3 || (cayo && t < 2.6) || (t > cargadoT - 0.4 && t < c[5] && i === 3)));
  chispitas.forEach((s, i) => { const t0 = t < 4 ? CAE : t < 6 ? 4.32 : t < c[5] ? ZAP1 : ZAP2, o = t < 4 ? TECHO : t < 6 ? tmp.set(SX, SY - 0.1, 0.1) : t < c[5] ? tmp.set(CX + 1.75 - 0.13, CY - 0.35, 0.15) : tmp.set(DX - 0.43, DY - 0.05, 0.15);
    const u = (t - t0 - (i % 3) * 0.02) / 0.55; ver(s.m, u > 0 && u < 1, o.x + Math.cos(s.a) * s.v * 0.5 * u, o.y - 0.3 * u, o.z + Math.abs(Math.sin(s.a)) * s.v * 0.5 * u + 0.4 * u - 1.6 * u * u, 0.1 * (1 - u) + 0.03); });

  // ---- humo y fuego del motor ----
  const kh = prog(t, motorT - 0.3, humoT + 0.4) * (1 + 0.8 * prog(t, c[7], c[13])), kf = 0.55 * prog(t, humoT - 0.2, c[7]) + 0.9 * prog(t, c[9], c[15]);
  humoCapo.forEach((h, i) => { const u = ((t - motorT) * 0.45 + h.f) % 1; ver(h.m, kh > 0.02 && t > motorT - 0.3 + h.f * 0.6, CX + h.dx * (0.6 + u) + 0.3 * Math.sin(u * 5 + i), carY - 1.45, 1.1 + 3.4 * u * kh, (0.35 + 1.0 * u) * kh, (0.35 + 1.0 * u) * kh, 0.72 * (1 - u * u)); });
  llamasCapo.forEach(l => llamaEn(l.m, t, CX + l.dx, carY - 1.75, 0.98, kf * (0.8 + 0.25 * Math.sin(l.f * 3)) * (kf > 0.02 ? 1 : 0), l.f));

  // ---- anillos de voltaje ----
  anillos.forEach((m, i) => { const k0 = popIn(t, ANILLOS + i * 0.07, END + 9, 0.25); m.visible = k0 > 0.01; m.scale.setScalar(Math.max(k0, 0.001)); m.material.opacity = (0.5 + 0.45 * Math.sin(t * 6 - i * 0.9)) * (1 - 0.35 * i / NA); });

  // ---- el pie del gancho ----
  const pieOn = t > 3.2 && t < 4.82; gPie.visible = pieOn;
  if (pieOn) { gPie.position.set(SX - 0.05, SY - 0.1, lerp(0.5, 0.04, prog(t, 3.5, 4.3)) + 0.5 * prog(t, 4.36, 4.6)); gPie.rotation.z = Math.atan2(camera.position.x - gPie.position.x, -(camera.position.y - gPie.position.y)); }

  // ---- el conductor ----
  telefono.visible = false;
  const sentado = (cara, brazos, extra = {}) => P.posar(vivo({ x: HX, y: carY - 0.2, escala: 0.66, alto: -0.23 + (extra.alto || 0), cara, brazos, ladeo: extra.ladeo || 0, aplastar: extra.aplastar ?? 1 }, t, 0));
  if (enF4 || enF10) P.posar(oculto);
  else if (!afuera) {
    if (t < CAE) sentado('normal', VOLANTE);
    else if (t < c[1]) sentado('sorpresa', mezclar(ARRIBA, VOLANTE, prog(t, 1.3, 1.7)), { alto: hop(t, CAE + 0.02, 0.1, 0.3), aplastar: settle(t, CAE, 0.15) });
    else if (t < c[3]) sentado(t > bajeT - 0.1 && t < siT ? 'neutro' : 'triste', VOLANTE, { ladeo: t > bajeT ? 7 * Math.sin(t * 9) * (1 - prog(t, siT - 0.3, siT)) : 0 });
    else if (t < c[4]) sentado('sorpresa', mezclar(VOLANTE, ARRIBA, prog(t, c[3] + 0.2, c[3] + 0.5)), { alto: 0.03 * Math.abs(Math.sin(t * 14)) });
    else if (t < c[6]) { const tel = prog(t, llamaT - 0.35, llamaT), br = mezclar(VOLANTE, TELEFONO, tel);
      sentado(tel > 0.5 ? 'normal' : 'serio', br, { ladeo: t < llamaT - 0.4 ? 9 * Math.sin((t - c[5]) * 10) : 0 });
      if (tel > 0.3) { const h = manoMundo(P, br); telefono.visible = true; telefono.position.set(h.x - 0.04, h.y - 0.04, h.z + 0.02); telefono.rotation.z = P.raiz.rotation.z; } }
    else if (t < c[7]) sentado(t > motorT + 0.15 ? 'sorpresa' : 'normal', t > motorT + 0.15 ? mezclar(VOLANTE, TAPA, prog(t, motorT + 0.15, motorT + 0.45)) : VOLANTE, { alto: hop(t, motorT + 0.15, 0.08, 0.3) });
    else if (t < ANILLOS) sentado('sorpresa', mezclar(TAPA, ARRIBA, 0.5 + 0.5 * Math.sin(t * 9)), { alto: 0.04 * Math.abs(Math.sin(t * 9)) });
    else sentado('triste', TAPA, { ladeo: 4 * Math.sin(t * 5) });
  } else {
    if (t < saltaT) P.posar(vivo({ x: SX, y: SY, alto: SILL, cara: 'serio', brazos: mezclar(POSES.quieto, CRUZA, prog(t, c[12] + 0.3, c[12] + 0.7)), piernas: JUNTOS, aplastar: 1 - 0.1 * prog(t, saltaT - 0.3, saltaT) }, t, 0));
    else if (t < ATERRIZA) { const u = lin(t, saltaT, ATERRIZA); P.posar({ x: lerp(SX, LX, u), y: lerp(SY, LY, u), alto: SILL * (1 - u) + 0.75 * 4 * u * (1 - u), cara: 'sorpresa', brazos: CRUZA, piernas: JUNTOS, t }); }
    else if (t < A0) P.posar(vivo({ x: LX, y: LY, cara: t > tocarT ? 'sonrisa' : 'serio', brazos: CRUZA, piernas: JUNTOS, aplastar: settle(t, ATERRIZA, 0.2) }, t, 0));
    else if (t < A1) P.posar({ x: px(t), y: py(t), cara: 'serio', brazos: CRUZA, piernas: arrastra(t), ladeo: 7 * Math.sin(t * 7.5), inclina: 3.5 * Math.sin(t * 7.5), t });
    else P.posar(vivo({ x: FX, y: FY, cara: t > c[16] ? 'serio' : 'feliz', brazos: t > c[16] ? CRUZA : mezclar(CRUZA, ARRIBA, prog(t, A1, A1 + 0.3)), piernas: JUNTOS, alto: t > c[16] ? 0 : 0 }, t, 0));
  }

  // ---- "lo que pasaría": el mismo conductor, afuera ----
  rayoA(0, t); rayoB(0, t);
  if (enF4) { const baja = prog(t, pieT - 0.3, pieT + 0.15), zap = t > ZAP1, tiembla = zap ? 0.035 * Math.sin(t * 70) : 0;
    D2.posar(vivo({ x: lerp(SX + 0.1, CX + 1.75, baja) + tiembla, y: CY - 0.3, alto: SILL * (1 - baja) + (zap ? 0.05 : 0), cara: zap ? 'sorpresa' : t > soltarT - 0.3 ? 'normal' : 'sonrisa', brazos: zap ? TOCA_ZAP : mezclar(POSES.quieto, TOCA, prog(t, c[4] + 0.1, c[4] + 0.4)),
      piernas: baja < 1 ? 'paso' : 'quieto' }, zap ? t * 3 : t, 1));
    rayoA(prog(t, ZAP1 - 0.35, ZAP1) , t);
  } else if (enF10) { const zap = t > ZAP2, tiembla = zap ? 0.035 * Math.sin(t * 70) : 0, llego = t > c[10] + 0.75;
    D2.posar(vivo(llego ? { x: DX + tiembla, y: DY, cara: zap ? 'sorpresa' : t > c[11] ? 'neutro' : 'normal', brazos: zap ? ARRIBA : mezclar(POSES.quieto, ENCOGE, prog(t, subeT - 0.2, subeT + 0.1)), piernas: PASO_LARGO, alto: zap ? 0.05 : 0 }
      : { ...camina(t, c[10] - 0.1, c[10] + 0.75, DX - 1.3, DX, DY), cara: 'normal' }, zap ? t * 3 : t, 1));
    if (llego && t < c[10] + 0.76 + 0.02) {}
    rayoB(lin(t, subeT - 0.15, bajaT + 0.25), t);
  } else D2.posar(oculto);

  // ---- el vecino ----
  if (t < 5.0) N.posar(vivo({ x: 2.7, y: 13, cara: cayo ? 'sorpresa' : 'normal', brazos: cayo && t < 2.2 ? ARRIBA : 'quieto', alto: hop(t, CAE + 0.08, 0.25, 0.4) }, t, 2));
  else if (t < c[2] - 0.1) N.posar(vivo({ ...andaY(t, 5.0, c[2] - 0.15, lerp(2.7, NX, prog(t, 5.0, c[2] - 0.15)), 13, NY), cara: 'canchero' }, t, 2));
  else if (t < c[3]) { const rie = t < bajeT - 0.15, llama = prog(t, bajeT - 0.15, bajeT + 0.1) * (1 - prog(t, siT - 0.25, siT)), sen = prog(t, siT - 0.2, siT + 0.05);
    N.posar(vivo({ x: NX, y: NY, cara: rie ? 'feliz' : 'canchero', brazos: mezclar(mezclar(POSES.jarras, POSES.saludo, llama), SENALA_IZQ, sen), alto: rie ? 0.07 * Math.abs(Math.sin(t * 13)) : 0, ladeo: rie ? 6 * Math.sin(t * 13) : 0 }, rie ? t * 0.3 : t, 2)); }
  else if (t < ANILLOS + 0.15) { const susto = t > motorT + 0.2;
    N.posar(vivo({ x: NX, y: NY, cara: susto ? 'sorpresa' : 'canchero', brazos: susto ? mezclar(POSES.jarras, SENALA_IZQ, prog(t, motorT + 0.2, motorT + 0.5)) : 'jarras', alto: hop(t, motorT + 0.2, 0.14, 0.3) }, t, 2)); }
  else if (t < retroT - 0.3) { const lejos = t >= c[9] && t < c[15];      // durante la explicación espera más atrás: así no queda cortado al borde
    N.posar(vivo({ x: lejos ? 3.4 : NX, y: lejos ? 7.0 : NY, cara: t < c[8] ? 'sorpresa' : 'triste', brazos: t < c[8] ? ARRIBA : TAPA, piernas: JUNTOS, alto: hop(t, ANILLOS + 0.2, 0.22, 0.35), aplastar: settle(t, ANILLOS + 0.5, 0.15) }, t, 2)); }
  else { const u = lin(t, retroT - 0.3, END + 0.6); N.posar({ x: lerp(NX, 3.8, u), y: lerp(NY, -5.6, u), cara: 'triste', brazos: CRUZA, piernas: arrastra(t + 1), ladeo: 7 * Math.sin(t * 7.5 + 1), inclina: 3.5 * Math.sin(t * 7.5 + 1), t }); }
}

function charco(t, on) {
  gCharco.visible = on; if (!on) { B.posar(oculto); return; }
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  const suelta = prog(t, TIRA - 0.15, TIRA), br = mezclar(POSES.saludo, POSES.senala, suelta), cayo = t > SPLASH;
  B.posar(vivo({ x: CH.x - 2.6, y: CH.y + 0.4, cara: cayo ? 'feliz' : 'sonrisa', brazos: cayo ? mezclar(POSES.senala, ARRIBA, prog(t, SPLASH, SPLASH + 0.25)) : br, inclina: 6 * suelta * (1 - prog(t, SPLASH, SPLASH + 0.3)), alto: hop(t, SPLASH + 0.05, 0.18, 0.35) + hop(t, TIRA - 0.5, 0.06, 0.3) }, t, 3));
  const h = manoMundo(B, br), u = lin(t, TIRA, SPLASH); piedra.visible = !cayo;
  if (t < TIRA) piedra.position.set(h.x, h.y - 0.05, h.z + 0.08); else piedra.position.set(lerp(h.x, CH.x, u), lerp(h.y, CH.y, u), lerp(h.z, 0.05, u) + 1.1 * Math.sin(u * Math.PI));
  ondas.forEach((m, i) => { const r = (t - SPLASH) * 0.8 - i * 0.26; m.visible = r > 0.02 && r < 1.5; if (m.visible) { m.scale.setScalar(r); m.material.opacity = 0.95 * (1 - r / 1.5); } });
  gotas.forEach(g => { const v = (t - SPLASH) / 0.55; ver(g.m, v > 0 && v < 1, CH.x + Math.cos(g.a) * g.v * 0.35 * v, CH.y - 0.2 * v, 0.1 + g.v * 0.7 * v - 1.6 * v * v, 0.12 * (1 - v) + 0.04); });
}

k.run(t => {
  const x = camera.position.x;
  calle(t, Math.abs(x) < 30); charco(t, Math.abs(x - PX) < 30);
});
