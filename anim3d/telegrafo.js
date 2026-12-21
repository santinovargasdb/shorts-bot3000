// "Le avisaron que el barco iba a EXPLOTAR a 200 m… y volvió a sentarse a escribir" (historia, lote l2d-1).
// Vince Coleman, despachador de trenes de Halifax, 6-dic-1917. Look fondo 3D + personajes 2D (lib/look2d.js).
// Coordenadas de Blender: x derecha, y hacia el fondo, z arriba. Decorados, lado a lado en x:
//   PUERTO (0): la calle de Richmond que baja al agua, la estación, el muelle y el Mont-Blanc en llamas (y el choque, mar adentro).
//               Después de la explosión, las ruinas.
//   OFICINA (60): adentro de la estación: el escritorio con el telégrafo, la ventana al puerto y el reloj.
//   VÍA (120): el tren n.º 10 en el campo, los postes del telégrafo y la estación de Rockingham con su señal.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, back, popIn, hop, settle, vivo, camina, ARRIBA, TAPA, OIDOS, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';

const k = await montar('telegrafo');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(31), entre = (a, b) => a + (b - a) * azar();
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const MX = 60, RX = 120;

// ---------- tiempos ----------
const dosT = at('doscientos'), volvT = at('volvio'), c1barco = at('barco', c[1]);
const chocT = at('chocan', c[2]), ardT = at('arder', c[2]), CRASH = chocT + 0.35;
const abanT = at('abandona', c[3]), derivT = at('deriva', c[3]), muelT = at('muelle', c[3]);
const genteT = at('gente', c[4]), ventT = at('ventanas', c[4]);
const enfT = at('enfrente', c[5]);
const marT = at('marinero', c[6]), expl6T = at('explosivos', c[6]), explotarT = at('explotar', c[6]);
const jefeT = at('jefe', c[7]);
const acuT = at('acuerda', c[8]), nueveT = at('nueve', c[8]);
const pasajT = at('pasajeros', c[9]), ladoT = at('lado', c[9]);
const sientaT = at('sienta', c[10]), telegT = at('telegrafo', c[10]);
const tecleaT = at('teclea', c[11]), lineaT = at('linea', c[11]), mensT = at('mensaje', c[11]);
const frenenT = at('frenen', c[12]), llamasT = at('llamas', c[12]), explot12T = at('explotar', c[12]);
const agregaT = at('agrega', c[13]);
const ultimoT = at('ultimo', c[14]), adiosT = at('adios', c[14]), muchT = at('muchachos', c[14]);
const cuatroT = at('cuatro', c[15]), explotaT = at('explota', c[15]), EXT = explotaT + 0.04;
const ondaT = at('onda', c[16]), murT = at('mueren', c[16]);
const desapT = at('desaparece', c[17]), escT = at('escombros', c[17]);
const llegT = at('llegado', c[18]), frenanT = at('frenan', c[18]);
const seisT = at('seis', c[19]), vidT = at('vidrios', c[19]);
const vueltoT = at('vuelto', c[20]);

// ---------- materiales ----------
const [adoquin, vereda, tablas, ladrillo, chapa, pisoOf] = await Promise.all([
  L.pbr('cobblestone_01', 0.8), L.pbr('asphalt_02', 0.25, [1.05, 1.0, 0.95]), L.pbr('brown_planks_05', 0.45, [1.15, 1.05, 0.95]),
  L.pbr('brick_wall_001', 0.3), L.pbr('corrugated_iron', 0.3, [0.75, 0.68, 0.62]), L.pbr('brown_planks_05', 0.35, [1.45, 1.3, 1.1])]);
await Promise.all([L.cargarPiezas(), L.cargarObjetos(['Barrel_01', 'wooden_crate_01', 'old_military_crate', 'modular_electricity_poles', 'industrial_wall_lamp', 'wooden_bucket_01', 'hand_truck', 'metal_trash_can'])]);
const T = (col, s = 0.72) => toon(col, s);
const blanco = T([0.96, 0.96, 0.94], 0.82), negro = T([0.08, 0.08, 0.10], 0.7), gris = T([0.56, 0.58, 0.62]), grisOsc = T([0.24, 0.25, 0.29]);
const madera = T([0.72, 0.48, 0.24]), maderaOsc = T([0.42, 0.27, 0.15]), rojo = T([0.82, 0.14, 0.12]), amarillo = T([0.98, 0.80, 0.16], 0.78);
const verde = T([0.18, 0.46, 0.26], 0.75), verdeOsc = T([0.10, 0.28, 0.18], 0.75), bronce = T([0.85, 0.62, 0.25], 0.7), piedra = T([0.62, 0.60, 0.56], 0.78);
const pasto = T([0.55, 0.66, 0.28], 0.8), tierra = T([0.62, 0.52, 0.38], 0.8), agua = T([0.16, 0.42, 0.66], 0.85), aguaClara = T([0.55, 0.78, 0.92], 0.9);
const papel = T([0.98, 0.96, 0.88], 0.9), carbon = T([0.16, 0.13, 0.12], 0.8), ceniza = T([0.42, 0.40, 0.39], 0.8);
const PARED = [[0.98, 0.86, 0.58], [0.62, 0.80, 0.86], [0.98, 0.72, 0.60], [0.80, 0.88, 0.62], [0.95, 0.93, 0.86]].map(x => T(x, 0.84));
const TEJA = [[0.74, 0.26, 0.18], [0.30, 0.42, 0.58], [0.50, 0.34, 0.24]].map(x => T(x));
const marco = blanco, vidrio = liso([0.03, 0.04, 0.05], 0.06, [0.45, 0.70, 0.95], 0.45), luzVentana = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.82, 0.42) });

const fx = efectos(L), { lienzo, bolaTex, llamaTex, chispaTex, figura, ver, llamaEn, explosion, manoMundo } = fx;
const { ventana, arbol, HOJA, mecer } = decorado(L, { marco, vidrio, repisa: blanco });
const esf = (r, mat, padre, loc = [0, 0, 0], seg = 16) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat); m.castShadow = true; m.position.set(...loc); padre.add(m); return m; };
const EJE_Z = V3(0, 0, 1);
function barra(a, b, th, mat, padre) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), m = new THREE.Mesh(new THREE.BoxGeometry(th, th, d.length()), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(EJE_Z, d.normalize()); m.castShadow = true; padre.add(m); return m; }
const grietaTex = lienzo(128, 128, g => { g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.lineCap = 'round'; g.translate(64, 64);
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(30 * Math.cos(a) + 6, 30 * Math.sin(a)); g.lineTo(60 * Math.cos(a + 0.15), 60 * Math.sin(a + 0.15)); g.stroke(); }
  g.beginPath(); g.arc(0, 0, 16, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 34, 0.3, 2.6); g.stroke(); });
const pulsoTex = lienzo(128, 64, g => { g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#181420'; g.fillStyle = '#ffe24a';
  g.beginPath(); g.arc(22, 32, 13, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(50, 22, 62, 20, 9); g.fill(); g.stroke(); });       // "punto, raya"

/** Casa de madera con techo a dos aguas (cara = 1: el frente mira a -x; -1: mira a +x). */
function casa(padre, x, y, w, d, h, pared, teja, cara, frenteY = false) {
  caja([w, d, h], [x, y, h / 2], pared); caja([w + 0.1, d + 0.1, 0.5], [x, y, 0.25], gris);
  const sube = w * 0.32, largo = Math.hypot(w / 2 + 0.35, sube * (w / 2 + 0.35) / (w / 2)), ang = Math.atan2(sube, w / 2);
  for (const s of [-1, 1]) caja([largo, d + 0.7, 0.14], [x + s * (w / 4 + 0.12), y, h + sube / 2 + 0.02], teja, [0, s * ang, 0]);
  for (const yy of [y - d / 2 - 0.01, y + d / 2 + 0.01]) { const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([x - w / 2, yy, h, x + w / 2, yy, h, x, yy, h + sube], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, -1, 0, 0, -1, 0, 0, -1, 0], 3)); const m = new THREE.Mesh(g, pared.clone()); m.material.side = THREE.DoubleSide; padre.add(m); }
  const xf = x - cara * w / 2;
  for (const dy of [-d / 4 - 0.2, d / 4 + 0.2]) ventana(xf - cara * 0.04, y + dy, 1.75, 1.0, 1.15, cara);
  caja([0.14, 0.95, 2.0], [xf - cara * 0.03, y, 1.0], maderaOsc); caja([0.2, 1.2, 0.12], [xf - cara * 0.05, y, 2.07], blanco);
  for (const s of [-1, 1]) if (frenteY || s < 0) {                                       // ventanas en las caras de adelante y atrás
    const yy = y + s * (d / 2 + 0.03); for (const dx of [-w / 4, w / 4]) { caja([1.0, 0.08, 1.15], [x + dx, yy, 1.8], vidrio); caja([1.16, 0.1, 0.1], [x + dx, yy, 2.42], marco); caja([1.16, 0.1, 0.1], [x + dx, yy, 1.18], marco); caja([0.08, 0.1, 1.15], [x + dx, yy, 1.8], marco); } }
  caja([0.5, 0.5, 1.0], [x + w * 0.2, y + d * 0.2, h + sube * 0.6 + 0.4], ladrillo);
}

// ============================== PUERTO ==============================
const gPuerto = en(new THREE.Group()); mundo.add(gPuerto);
caja([400, 200, 0.2], [0, 10.2 - 100, -0.14], tierra);
caja([7.2, 30, 0.2], [0, -5, -0.1], adoquin);
for (const x of [-4.4, 4.4]) caja([1.6, 30, 0.26], [x, -5, 0.03], vereda);
const AGUA_Y = 10.2;
caja([400, 260, 0.2], [0, AGUA_Y + 130, -0.42], agua);
caja([60, 0.7, 0.75], [0, AGUA_Y, -0.06], piedra);                                         // malecón de piedra
const espuma = Array.from({ length: 40 }, () => { const m = caja([entre(0.5, 1.4), 0.06, 0.02], [0, 0, -0.3], aguaClara); m.castShadow = false; m.userData = { x: entre(-30, 30), y: entre(AGUA_Y + 2, 70), v: entre(0.2, 0.5), f: entre(0, 9) }; return m; });
// el muelle 6
caja([4.2, 9, 0.24], [-3.5, AGUA_Y + 4.5, 0.06], tablas);
for (let i = 0; i < 6; i++) for (const s of [-1, 1]) cil(0.13, 1.6, [-3.5 + s * 2.0, AGUA_Y + 0.8 + i * 1.6, -0.5], maderaOsc, 10);
traer('Barrel_01', [-4.6, AGUA_Y + 1.5, 0.18], 0.3); traer('wooden_crate_01', [-2.5, AGUA_Y + 1.2, 0.18], 0.4); traer('old_military_crate', [-2.4, AGUA_Y + 2.4, 0.18], 1.1);
// galpón de chapa a la izquierda del muelle
const galpon = [caja([8, 7, 4.5], [-12.5, AGUA_Y - 4.2, 2.25], chapa), caja([8.4, 7.4, 0.3], [-12.5, AGUA_Y - 4.2, 4.6], grisOsc)];
// la otra orilla (Dartmouth)
for (const [x, y, r, col] of [[-40, 95, 16, [0.45, 0.58, 0.30]], [-8, 100, 14, [0.52, 0.62, 0.34]], [26, 96, 17, [0.42, 0.55, 0.28]], [55, 104, 18, [0.50, 0.60, 0.32]]]) { const m = esf(r, T(col, 0.8), gPuerto, [x, y, -r * 0.55], 24); m.scale.z = 0.55; }
for (let i = 0; i < 9; i++) { const x = -32 + i * 8 + entre(-2, 2); caja([2.4, 2, 2.2], [x, 88 + entre(-2, 2), 1.4], PARED[i % 5]); caja([2.6, 2.2, 0.5], [x, 88, 2.7], TEJA[i % 3]); }
// ---- lo que queda en pie hasta la explosión ----
const gIntacto = en(new THREE.Group()); gPuerto.add(gIntacto);
// la estación de Richmond: el frente mira a la cámara (-y)
const ES = V3(6.4, 6.4, 0), PUERTA = V3(4.9, 3.85, 0);
caja([5.4, 5, 3.6], [ES.x, ES.y, 1.8], tablas); caja([5.6, 5.2, 0.4], [ES.x, ES.y, 0.2], ladrillo);
for (const s of [-1, 1]) caja([3.4, 5.9, 0.16], [ES.x + s * 1.55, ES.y, 4.15], TEJA[0], [0, s * rad(28), 0]);
caja([5.8, 1.2, 0.12], [ES.x, ES.y - 3.0, 3.1], maderaOsc, [rad(-12), 0, 0]);               // alero sobre el andén
for (const x of [ES.x - 2.6, ES.x + 2.6]) caja([0.12, 0.12, 3.0], [x, ES.y - 3.5, 1.5], maderaOsc);
caja([1.0, 0.1, 2.1], [PUERTA.x, PUERTA.y, 1.05], T([0.18, 0.12, 0.08])); caja([1.2, 0.12, 0.12], [PUERTA.x, PUERTA.y - 0.02, 2.15], blanco);
for (const x of [ES.x + 0.4, ES.x + 2.0]) { caja([1.0, 0.08, 1.1], [x, PUERTA.y - 0.01, 1.8], vidrio); caja([1.16, 0.1, 0.1], [x, PUERTA.y - 0.03, 2.4], marco); caja([1.16, 0.1, 0.1], [x, PUERTA.y - 0.03, 1.2], marco); caja([0.08, 0.1, 1.1], [x, PUERTA.y - 0.03, 1.8], marco); }
caja([3.2, 0.08, 0.55], [ES.x - 0.2, PUERTA.y - 0.06, 2.75], blanco); texto('RICHMOND', 0.3, '#1d4fa0').position.set(ES.x - 0.2, PUERTA.y - 0.12, 2.75);
// el pizarrón de horarios (tren n.º 10, 8:55)
const PIZ = V3(ES.x + 1.25, PUERTA.y - 0.08, 1.35);
caja([1.1, 0.06, 0.62], [PIZ.x, PIZ.y + 0.03, PIZ.z], verdeOsc); caja([1.2, 0.08, 0.06], [PIZ.x, PIZ.y + 0.02, PIZ.z + 0.32], madera); caja([1.2, 0.08, 0.06], [PIZ.x, PIZ.y + 0.02, PIZ.z - 0.32], madera);
texto('TREN Nº 10', 0.075, '#ffffff').position.set(PIZ.x, PIZ.y - 0.01, PIZ.z + 0.19); texto('SAINT JOHN', 0.06, '#ffffff').position.set(PIZ.x, PIZ.y - 0.01, PIZ.z + 0.06);
texto('8:55', 0.17, '#ffd23a').position.set(PIZ.x, PIZ.y - 0.01, PIZ.z - 0.15);
traer('hand_truck', [ES.x + 2.9, 3.3, 0.2], 2.6); traer('wooden_crate_01', [ES.x - 2.2, 3.4, 0.2], 0.2); traer('Barrel_01', [ES.x - 2.9, 3.6, 0.2], 1.0); traer('industrial_wall_lamp', [ES.x + 2.4, PUERTA.y - 0.05, 2.6], rad(180));
// vías y un vagón de carga a la derecha de la estación
for (const x of [10.4, 11.6]) caja([0.08, 24, 0.12], [x, -2, 0.06], gris);
for (let y = -14; y < 10; y += 0.7) caja([1.8, 0.22, 0.06], [11, y, 0.02], maderaOsc);
caja([2.6, 7, 2.4], [11, 4.5, 1.7], T([0.55, 0.20, 0.14])); caja([2.8, 7.2, 0.15], [11, 4.5, 2.95], grisOsc); texto('CGR', 0.4, '#ffffff').position.set(9.68, 4.5, 2.0);
for (const y of [2, 7]) { const r = cil(0.35, 0.12, [9.7, y, 0.35], negro, 14); r.rotation.x = Math.PI / 2; }
// casas de Richmond (a los dos lados de la calle, y una fila al fondo para las tomas hacia el pueblo)
[[-7.6, -12.5, 1, 0], [-7.6, -5.5, 2, 1], [-7.6, 1.2, 3, 2], [-7.6, 7.2, 0, 0]].forEach(([x, y, p, t]) => casa(gIntacto, x, y, 5.6, 5.6, entre(3.0, 3.5), PARED[p], TEJA[t], -1));
[[7.6, -6.0, 4, 2], [7.6, -12.8, 2, 1]].forEach(([x, y, p, t]) => casa(gIntacto, x, y, 5.6, 5.6, entre(3.0, 3.5), PARED[p], TEJA[t], 1));
[[-2.6, -21, 0, 1], [3.6, -21.5, 3, 0], [-9, -21, 4, 2], [10, -21, 1, 1]].forEach(([x, y, p, t]) => casa(gIntacto, x, y, 5.2, 5.0, 3.3, PARED[p], TEJA[t], 1, true));
// el balcón de la vecina que mira desde la ventana
caja([1.0, 1.7, 0.12], [-4.35, -0.4, 2.5], madera); for (let i = 0; i < 6; i++) caja([0.05, 0.05, 0.7], [-3.9, -1.15 + i * 0.3, 2.85], blanco); caja([0.06, 1.7, 0.06], [-3.9, -0.4, 3.2], blanco);
for (const [x, y, a] of [[-11.5, -9, 6], [11.8, -1, 6.5], [-12, 3, 7], [13, -15, 7], [-14, -24, 7], [14, -25, 6.5]]) arbol(x, y, a, HOJA, gIntacto);
traer('fire_hydrant' in {} ? 'Barrel_01' : 'metal_trash_can', [-3.2, -3.5, 0.18], 0.3); traer('wooden_bucket_01', [3.3, -2.0, 0.18], 0.4);
// ---- las ruinas (después de la explosión) ----
const gRuina = en(new THREE.Group()); gPuerto.add(gRuina);
const RUINA_SITIOS = [[ES.x, ES.y, 5.4, 5], [-7.6, -12.5, 5.6, 5.6], [-7.6, -5.5, 5.6, 5.6], [-7.6, 1.2, 5.6, 5.6], [-7.6, 7.2, 5.6, 5.6], [7.6, -6, 5.6, 5.6], [7.6, -12.8, 5.6, 5.6], [-2.6, -21, 5.2, 5], [3.6, -21.5, 5.2, 5], [11, 4.5, 2.6, 7]];
for (const [x, y, w, d] of RUINA_SITIOS) {
  for (let i = 0; i < 26; i++) { const s = entre(0.3, 0.9); caja([s * entre(1, 2.4), s * entre(0.4, 1), s * 0.5], [x + entre(-w / 2, w / 2), y + entre(-d / 2, d / 2), s * 0.2], [tablas, carbon, ceniza, madera][i % 4], [entre(-0.4, 0.4), entre(-0.4, 0.4), entre(0, 3)]); }
  for (let i = 0; i < 3; i++) { const h = entre(0.8, 2.2); caja([0.16, 0.16, h], [x + entre(-w / 2, w / 2), y + entre(-d / 2, d / 2), h / 2], carbon, [entre(-0.3, 0.3), entre(-0.3, 0.3), 0]); }
  const m = esf(1, ceniza, gRuina, [x, y, -0.2], 10); m.scale.set(w * 0.45, d * 0.45, 0.7);
}
caja([2.2, 0.16, 1.4], [ES.x + 1.3, ES.y - 1.4, 0.7], tablas, [0, rad(20), rad(8)]);                                   // un pedazo de pared de la estación
const LLAVE_R = V3(ES.x - 1.2, 3.9, 0.62);                                                  // el telégrafo, entre los escombros
caja([0.9, 0.7, 0.5], [LLAVE_R.x, LLAVE_R.y + 0.1, 0.25], carbon, [0.08, -0.06, 0.2]);
const gLlaveR = new THREE.Group(); gLlaveR.position.copy(LLAVE_R); gLlaveR.rotation.z = 0.35; gRuina.add(gLlaveR);
caja([0.28, 0.14, 0.04], [0, 0, 0], maderaOsc, [0, 0, 0], gLlaveR); caja([0.22, 0.03, 0.025], [0.02, 0, 0.05], bronce, [0, rad(-6), 0], gLlaveR); cil(0.028, 0.03, [0.12, 0, 0.075], negro, 12, gLlaveR);
const humoRuina = Array.from({ length: 14 }, (_, i) => ({ m: figura(bolaTex, [0.2, 0.19, 0.2]), x: RUINA_SITIOS[i % RUINA_SITIOS.length][0] + entre(-1.5, 1.5), y: RUINA_SITIOS[i % RUINA_SITIOS.length][1] + entre(-1.5, 1.5), f: i / 14, r: entre(1.4, 2.6) }));
const llamasRuina = Array.from({ length: 26 }, (_, i) => ({ m: figura(llamaTex), x: RUINA_SITIOS[i % RUINA_SITIOS.length][0] + entre(-1.6, 1.6), y: RUINA_SITIOS[i % RUINA_SITIOS.length][1] + entre(-1.6, 1.6), k: entre(1.0, 2.2), f: entre(0, 9) }));
// ---- los barcos ----
en(gPuerto);
function barco(padre, casco, franja, nombre, largo = 13) {
  const g = new THREE.Group(); padre.add(g); en(g);
  caja([largo, 2.6, 2.4], [0, 0, 0.6], casco); caja([largo + 0.1, 2.66, 0.35], [0, 0, -0.25], franja);
  const proa = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.4, 3, 1).rotateX(Math.PI / 2), casco); proa.scale.set(1.4, 1, 1); proa.position.set(largo / 2 + 0.35, 0, 0.6); proa.rotation.z = Math.PI; proa.castShadow = true; g.add(proa);
  caja([largo - 1, 2.4, 0.12], [0, 0, 1.86], madera);
  caja([2.6, 2.0, 1.4], [-largo / 2 + 2.8, 0, 2.6], blanco); caja([2.9, 2.2, 0.15], [-largo / 2 + 2.8, 0, 3.35], grisOsc);
  for (let i = 0; i < 4; i++) caja([0.4, 0.06, 0.35], [-largo / 2 + 1.8 + i * 0.66, -1.02, 2.8], vidrio);
  cil(0.42, 2.4, [-largo / 2 + 4.6, 0, 3.2], negro, 18); cil(0.44, 0.35, [-largo / 2 + 4.6, 0, 3.9], rojo, 18);
  for (const x of [-largo / 2 + 1.0, largo / 2 - 2.2]) { cil(0.08, 6, [x, 0, 4.9], maderaOsc, 8); }
  const m = texto(nombre, 0.42, '#ffffff', { padre: g }); m.position.set(largo / 2 - 3.2, -1.33, 1.15);
  const m2 = texto(nombre, 0.42, '#ffffff', { padre: g }); m2.position.set(largo / 2 - 3.2, 1.33, 1.15); m2.rotation.z = Math.PI;
  return g;
}
const gMB = barco(gPuerto, T([0.20, 0.21, 0.24]), rojo, 'MONT-BLANC');
for (const [x, y] of [[0.8, -0.5], [1.6, 0.4], [2.4, -0.4], [3.2, 0.5], [-0.2, 0.3]]) traer('Barrel_01', [x, y, 1.92], entre(0, 3), 0.9);      // los barriles de benzol, en cubierta
for (const [x, y] of [[4.6, 0.3], [5.3, -0.4]]) traer('old_military_crate', [x, y, 1.92], entre(0, 3));
const gImo = barco(gPuerto, T([0.34, 0.40, 0.36]), T([0.15, 0.15, 0.17]), 'IMO', 12); gImo.rotation.z = Math.PI - 0.3;             // la proa del Imo apunta a -x
const bote = new THREE.Group(); gPuerto.add(bote); en(bote);
caja([2.4, 1.0, 0.45], [0, 0, 0.0], blanco); caja([2.2, 0.8, 0.1], [0, 0, 0.2], madera);
const remos = [-1, 1].map(s => barra([0, s * 0.5, 0.25], [0.3, s * 1.4, -0.2], 0.05, madera, bote));
en(gPuerto);
const PIER = V3(-3.0, AGUA_Y + 7.2, 0), CANAL = V3(-14, 36, 0), EXC = V3(PIER.x + 1, PIER.y, 3.2);
const fuegoBarco = Array.from({ length: 9 }, (_, i) => ({ m: figura(llamaTex), x: entre(-1, 4.5), y: entre(-0.6, 0.6), k: entre(0.9, 1.8), f: entre(0, 9) }));
const humoBarco = Array.from({ length: 12 }, (_, i) => ({ m: figura(bolaTex, [0.17, 0.16, 0.18]), f: i / 12, r: entre(1.0, 2.0), dx: entre(-1, 4) }));
const chispasChoque = Array.from({ length: 14 }, (_, i) => ({ m: figura(chispaTex), a: i * 0.45, v: entre(1.5, 3.5) }));
const fuegos = Array.from({ length: 16 }, () => figura(bolaTex));
const NESC = 60, escombro = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), carbon, NESC); escombro.castShadow = true; gPuerto.add(escombro);
const ESC = Array.from({ length: NESC }, () => ({ vx: entre(-10, 10), vy: entre(-12, 2), vz: entre(5, 16), s: entre(0.2, 0.6), r: entre(0, 6), w: entre(-7, 7) }));
const hongo = Array.from({ length: 16 }, (_, i) => ({ m: figura(bolaTex, [0.30, 0.28, 0.30]), a: i * 2.4, f: i / 16 }));

// ============================== OFICINA ==============================
const gOficina = en(new THREE.Group()); mundo.add(gOficina);
const muro = T([0.86, 0.80, 0.62], 0.84), zocalo = T([0.40, 0.25, 0.14], 0.75), techoM = T([0.93, 0.90, 0.82], 0.85);
caja([10.4, 9.4, 0.2], [MX, 0, -0.1], pisoOf);
const FY = 4.5, VX0 = MX - 2.9, VX1 = MX - 0.5, VZ0 = 1.0, VZ1 = 2.9;                         // ventana grande al puerto
const pared = (x0, x1, z0, z1, mat = muro) => caja([x1 - x0, 0.3, z1 - z0], [(x0 + x1) / 2, FY, (z0 + z1) / 2], mat);
pared(MX - 5.2, VX0, 0, 4.2); pared(VX1, MX + 5.2, 0, 4.2); pared(VX0, VX1, 0, VZ0); pared(VX0, VX1, VZ1, 4.2);
caja([10.4, 0.34, 0.9], [MX, FY - 0.03, 0.45], zocalo);
caja([0.1, 0.36, VZ1 - VZ0], [(VX0 + VX1) / 2, FY, (VZ0 + VZ1) / 2], marco); caja([VX1 - VX0, 0.36, 0.1], [(VX0 + VX1) / 2, FY, 1.95], marco);
caja([VX1 - VX0 + 0.3, 0.5, 0.1], [(VX0 + VX1) / 2, FY - 0.2, VZ0 - 0.04], madera);
for (const s of [-1, 1]) { caja([0.3, 9.4, 4.2], [MX + s * 5.2, 0, 2.1], muro); caja([0.34, 9.4, 0.9], [MX + s * 5.03, 0, 0.45], zocalo); }
caja([0.32, 1.3, 2.25], [MX - 5.06, 0.1, 1.12], T([0.12, 0.08, 0.06]));                     // el hueco de la puerta (oscuro)
caja([10.6, 9.6, 0.3], [MX, 0, 4.35], techoM);
for (const y of [-2.5, 0.5, 3.5]) caja([10.4, 0.25, 0.3], [MX, y, 4.1], madera);
// el escritorio
const DESK = V3(MX, 2.0, 0), TOP = 0.82;
caja([2.6, 1.0, 0.08], [DESK.x, DESK.y, TOP - 0.04], madera); caja([0.7, 0.9, 0.74], [DESK.x - 0.9, DESK.y, 0.37], maderaOsc); caja([0.7, 0.9, 0.74], [DESK.x + 0.9, DESK.y, 0.37], maderaOsc);
for (const dx of [-0.9, 0.9]) for (const z of [0.2, 0.45, 0.68]) caja([0.5, 0.04, 0.16], [DESK.x + dx, DESK.y - 0.46, z], madera);
// el telégrafo: llave de bronce y receptor
const KEY = V3(DESK.x + 0.45, DESK.y + 0.1, TOP);
caja([0.3, 0.16, 0.04], [KEY.x, KEY.y, KEY.z + 0.02], maderaOsc);
const palanca = new THREE.Group(); palanca.position.set(KEY.x - 0.08, KEY.y, KEY.z + 0.08); gOficina.add(palanca);
caja([0.24, 0.035, 0.025], [0.1, 0, 0], bronce, [0, 0, 0], palanca); cil(0.032, 0.03, [0.21, 0, 0.03], negro, 14, palanca);
cil(0.02, 0.06, [KEY.x - 0.08, KEY.y, KEY.z + 0.06], bronce, 8);
const RECEP = V3(DESK.x + 0.95, DESK.y + 0.15, TOP);
caja([0.3, 0.2, 0.04], [RECEP.x, RECEP.y, RECEP.z + 0.02], maderaOsc); for (const dx of [-0.06, 0.06]) cil(0.04, 0.12, [RECEP.x + dx, RECEP.y, RECEP.z + 0.1], T([0.55, 0.15, 0.10]), 12);
const brazoRec = caja([0.24, 0.03, 0.02], [RECEP.x, RECEP.y, RECEP.z + 0.19], bronce);
// la libreta parada donde escribe los mensajes
const PAD = V3(DESK.x - 0.55, DESK.y - 0.05, TOP);
const gPad = new THREE.Group(); gPad.position.copy(PAD); gPad.rotation.x = rad(-14); gOficina.add(gPad);
caja([0.56, 0.03, 0.72], [0, 0, 0.36], papel, [0, 0, 0], gPad); caja([0.6, 0.04, 0.06], [0, 0.005, 0.72], maderaOsc, [0, 0, 0], gPad);
const lineasPad = [['FRENEN EL TREN', 0.05, '#1e1428'], ['BARCO DE MUNICIONES', 0.036, '#1e1428'], ['EN LLAMAS', 0.036, '#1e1428'], ['VA A EXPLOTAR', 0.05, '#b5231d'], ['ADIÓS, MUCHACHOS', 0.042, '#1d4fa0']]
  .map(([txt, h, col], i) => { const m = texto(txt, h, col, { padre: gPad }); m.position.set(0, -0.02, 0.62 - i * 0.12); m.visible = false; return m; });
caja([0.16, 0.1, 0.03], [DESK.x - 0.05, DESK.y - 0.2, TOP + 0.015], papel, [0, 0, 0.2]); cil(0.035, 0.07, [DESK.x + 0.1, DESK.y + 0.3, TOP + 0.035], negro, 10);
// lámpara de escritorio verde
cil(0.07, 0.03, [DESK.x + 1.05, DESK.y - 0.25, TOP + 0.015], bronce, 12); cil(0.012, 0.32, [DESK.x + 1.05, DESK.y - 0.25, TOP + 0.17], bronce, 8);
caja([0.34, 0.14, 0.06], [DESK.x + 1.05, DESK.y - 0.3, TOP + 0.34], verde, [rad(-15), 0, 0]);
// el cable del telégrafo: de la llave sube por la pared y sale por la ventana
const CAB = [V3(KEY.x, KEY.y + 0.1, KEY.z + 0.03), V3(KEY.x, FY - 0.2, KEY.z + 0.03), V3(KEY.x, FY - 0.2, 3.3), V3(VX1 + 0.2, FY - 0.2, 3.3), V3(VX1 + 0.2, FY - 0.2, 2.7)];
for (let i = 0; i < CAB.length - 1; i++) barra(CAB[i].toArray(), CAB[i + 1].toArray(), 0.025, negro, gOficina);
const largoCab = CAB.slice(1).reduce((s, p, i) => s + p.distanceTo(CAB[i]), 0);
const puntoCab = u => { let d = u * largoCab; for (let i = 0; i < CAB.length - 1; i++) { const l = CAB[i].distanceTo(CAB[i + 1]); if (d <= l) return CAB[i].clone().lerp(CAB[i + 1], d / l); d -= l; } return CAB[CAB.length - 1].clone(); };
const pulsosCab = Array.from({ length: 5 }, (_, i) => ({ m: figura(pulsoTex), f: i / 5 }));
// el reloj de pared
const RELOJ = V3(MX + 2.3, FY - 0.17, 2.95);
const caraReloj = lienzo(256, 256, g => { g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fillStyle = '#fbf3df'; g.fill(); g.lineWidth = 14; g.strokeStyle = '#3a2414'; g.stroke();
  g.fillStyle = '#1e1428'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) { const a = h * Math.PI / 6; g.fillText(String(h), 128 + 88 * Math.sin(a), 128 - 88 * Math.cos(a)); } });
const relojM = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: caraReloj })); relojM.position.copy(RELOJ); gOficina.add(relojM);
cil(0.46, 0.06, [RELOJ.x, RELOJ.y + 0.04, RELOJ.z], maderaOsc, 32).rotation.x = Math.PI / 2;
const aguja = (largo, ancho) => { const g = new THREE.Group(); g.position.set(RELOJ.x, RELOJ.y - 0.02, RELOJ.z); gOficina.add(g); const m = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.01, largo).translate(0, 0, largo * 0.4), new THREE.MeshBasicMaterial({ color: 0x1e1428 })); g.add(m); return g; };
const agujaH = aguja(0.24, 0.035), agujaM = aguja(0.36, 0.022);
// muebles: casillero, perchero, mapa de la línea, lámpara colgante, estufa
caja([1.5, 0.5, 2.0], [MX + 3.9, FY - 0.45, 1.0], maderaOsc); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) caja([0.25, 0.04, 0.3], [MX + 3.35 + j * 0.28, FY - 0.71, 0.4 + i * 0.4], [papel, amarillo, papel, blanco][(i + j) % 4]);
cil(0.03, 1.8, [MX - 3.8, 2.6, 0.9], maderaOsc, 8); caja([0.5, 0.05, 0.05], [MX - 3.8, 2.6, 1.8], maderaOsc);
const sombreroPerchero = esf(0.17, T([0.25, 0.18, 0.12]), gOficina, [MX - 3.8, 2.55, 1.85], 12); sombreroPerchero.scale.z = 0.55;
const mapaTex = lienzo(512, 256, g => { g.fillStyle = '#f3e6c4'; g.fillRect(0, 0, 512, 256); g.lineWidth = 8; g.strokeStyle = '#3a2414'; g.strokeRect(4, 4, 504, 248);
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 190); g.bezierCurveTo(160, 150, 260, 120, 470, 60); g.stroke();
  g.fillStyle = '#b5231d'; g.font = '800 26px Montserrat'; for (const [x, y, n] of [[44, 190, 'HALIFAX'], [150, 162, 'ROCKINGHAM'], [330, 104, 'WINDSOR JCT.'], [460, 62, 'TRURO']]) { g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.fillText(n, x + 4, y - 22); } });
const mapa = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.85).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: mapaTex })); mapa.position.set(MX + 0.2, FY - 0.17, 2.75); gOficina.add(mapa);
const calTex = lienzo(160, 220, g => { g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 160, 220); g.fillStyle = '#b5231d'; g.fillRect(0, 0, 160, 56); g.lineWidth = 6; g.strokeStyle = '#3a2414'; g.strokeRect(3, 3, 154, 214);
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '800 26px Montserrat'; g.fillText('DIC 1917', 80, 38); g.fillStyle = '#1e1428'; g.font = '800 120px Montserrat'; g.fillText('6', 80, 175); });
const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.58).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: calTex })); cal.position.set(MX - 3.6, FY - 0.17, 2.2); gOficina.add(cal);
for (let i = 0; i < 3; i++) { caja([1.2, 0.3, 0.04], [MX + 3.9, FY - 0.3, 2.5 + i * 0.45], madera); for (let j = 0; j < 6; j++) caja([0.1, 0.22, 0.32], [MX + 3.45 + j * 0.17, FY - 0.3, 2.68 + i * 0.45], [rojo, verde, T([0.2, 0.3, 0.6]), maderaOsc][(i + j) % 4]); }
const lampara = new THREE.Group(); lampara.position.set(MX + 0.3, 1.6, 4.2); gOficina.add(lampara); barra([0, 0, 0], [0, 0, -0.9], 0.02, negro, lampara);
const pantalla = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.22, 16).rotateX(Math.PI / 2), verde); pantalla.position.z = -1.0; lampara.add(pantalla); esf(0.08, luzVentana, lampara, [0, 0, -1.08], 10);
cil(0.3, 0.9, [MX - 4.2, 3.6, 0.45], negro, 16); cil(0.08, 3.4, [MX - 4.2, 3.6, 2.6], negro, 8);
traer('wooden_crate_01', [MX + 4.0, 0.6, 0], 0.3); traer('wooden_bucket_01', [MX - 3.2, 3.6, 0], 0.5);
// afuera de la ventana: la calle, el agua y el barco que arde
caja([30, 6, 0.2], [MX - 6, FY + 3.2, -0.1], adoquin); caja([120, 120, 0.2], [MX - 6, FY + 66, -0.4], agua);
for (const [x, y, r] of [[MX - 30, 95, 16], [MX + 4, 100, 15]]) { const m = esf(r, T([0.48, 0.60, 0.32], 0.8), gOficina, [x, y, -r * 0.55], 20); m.scale.z = 0.55; }
const VB = V3(MX - 9.5, 38, 0);
const gMBv = new THREE.Group(); gMBv.position.copy(VB); gOficina.add(gMBv);
caja([13, 2.6, 2.4], [0, 0, 0.6], T([0.20, 0.21, 0.24]), [0, 0, 0], gMBv); caja([2.6, 2, 1.4], [-3.7, 0, 2.6], blanco, [0, 0, 0], gMBv); cil(0.42, 2.4, [-1.9, 0, 3.2], negro, 14, gMBv);
const fuegoV = Array.from({ length: 6 }, (_, i) => ({ m: figura(llamaTex), x: VB.x - 1 + i * 1.2, k: entre(1.6, 2.6), f: entre(0, 9) }));
const humoV = Array.from({ length: 8 }, (_, i) => ({ m: figura(bolaTex, [0.17, 0.16, 0.18]), f: i / 8, r: entre(2, 3.5) }));

// ============================== VÍA ==============================
const gVia = en(new THREE.Group()); mundo.add(gVia);
caja([400, 300, 0.2], [RX, 60, -0.12], pasto);
const VY = 4.0;
caja([200, 3.2, 0.24], [RX, VY, 0.0], T([0.55, 0.52, 0.48], 0.8));
const NT = 300, durmientes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 2.4, 0.1), maderaOsc, NT), o3 = new THREE.Object3D();
for (let i = 0; i < NT; i++) { o3.position.set(RX - 90 + i * 0.6, VY, 0.16); o3.updateMatrix(); durmientes.setMatrixAt(i, o3.matrix); } durmientes.receiveShadow = true; gVia.add(durmientes);
for (const dy of [-0.72, 0.72]) caja([200, 0.08, 0.12], [RX, VY + dy, 0.26], gris);
// postes del telégrafo junto a la vía
const POSTE_Y = 7.2, POSTES = [-60, -45, -30, -16, 16, 30];
for (const x of POSTES) traer('modular_electricity_poles', [RX + x, POSTE_Y, 0], rad(90));
for (let i = 0; i < POSTES.length - 1; i++) for (const dz of [0, 0.35]) cable([RX + POSTES[i], POSTE_Y, 8.2 + dz], [RX + POSTES[i + 1], POSTE_Y, 8.2 + dz]);
const pulsosVia = Array.from({ length: 6 }, (_, i) => ({ m: figura(pulsoTex), f: i / 6 }));
// la estación de Rockingham y su señal
const RK = V3(RX + 5.5, 9.0, 0);
caja([4.4, 3.2, 3.0], [RK.x, RK.y, 1.5], tablas); for (const s of [-1, 1]) caja([2.9, 3.8, 0.14], [RK.x + s * 1.25, RK.y, 3.35], TEJA[2], [0, s * rad(26), 0]);
caja([1.0, 0.1, 2.0], [RK.x - 0.8, RK.y - 1.62, 1.0], T([0.18, 0.12, 0.08])); caja([1.0, 0.08, 0.9], [RK.x + 1.0, RK.y - 1.62, 1.8], vidrio);
caja([3.6, 0.08, 0.5], [RK.x, RK.y - 1.66, 2.65], blanco); texto('ROCKINGHAM', 0.24, '#b5231d').position.set(RK.x, RK.y - 1.72, 2.65);
caja([14, 2.0, 0.4], [RX + 5, VY + 2.0, 0.2], T([0.66, 0.62, 0.56], 0.8));                   // andén
const ANDEN_Z = 0.4;
const SEN = V3(RX + 2.6, VY + 2.4, ANDEN_Z);
cil(0.07, 4.6, [SEN.x, SEN.y, SEN.z + 2.3], grisOsc, 10); esf(0.1, grisOsc, gVia, [SEN.x, SEN.y, SEN.z + 4.65], 10);
const brazoSen = new THREE.Group(); brazoSen.position.set(SEN.x, SEN.y - 0.1, SEN.z + 4.2); gVia.add(brazoSen);
caja([1.3, 0.05, 0.22], [0.7, 0, 0], rojo, [0, 0, 0], brazoSen); caja([0.14, 0.06, 0.2], [1.0, -0.01, 0], blanco, [0, 0, 0], brazoSen);
traer('Barrel_01', [RX + 11.5, VY + 2.4, ANDEN_Z], 0.4); traer('wooden_crate_01', [RX + 0.5, VY + 2.5, ANDEN_Z], 0.3); traer('hand_truck', [RX + 6.5, VY + 2.6, ANDEN_Z], 2.2);
for (let x = -60; x < 60; x += 0.9) caja([0.08, 0.08, 0.9], [RX + x, 13, 0.45], blanco);
cable([RX - 60, 13, 0.7], [RX + 60, 13, 0.7], 0.02); cable([RX - 60, 13, 0.4], [RX + 60, 13, 0.4], 0.02);
for (const [x, y, a] of [[-30, 20, 6], [-14, 24, 7], [3, 18, 6.5], [18, 21, 7], [30, 17, 6], [-46, 18, 6.5], [-8, 16, 5.5], [24, 28, 8]]) arbol(RX + x, y, a, HOJA, gVia);
for (const [x, y, r] of [[-40, 70, 22], [10, 80, 26], [50, 66, 20]]) { const m = esf(r, T([0.48, 0.62, 0.30], 0.8), gVia, [RX + x, y, -r * 0.55], 24); m.scale.z = 0.5; }
// el tren n.º 10
const gTren = new THREE.Group(); gVia.add(gTren); en(gTren);
const caldera = cil(0.68, 4.2, [2.1, 0, 1.75], negro, 22); caldera.rotation.y = Math.PI / 2;
cil(0.24, 0.9, [3.6, 0, 2.75], negro, 14); cil(0.34, 0.2, [3.6, 0, 3.25], negro, 14); esf(0.3, bronce, gTren, [2.2, 0, 2.45], 14);
caja([1.9, 2.1, 2.0], [-0.55, 0, 2.05], negro); caja([2.2, 2.3, 0.14], [-0.55, 0, 3.12], rojo); caja([0.7, 0.06, 0.6], [-0.55, -1.06, 2.35], luzVentana);
texto('Nº 10', 0.26, '#ffd23a', { padre: gTren }).position.set(-0.55, -1.08, 1.5);
const faro = esf(0.2, new THREE.MeshBasicMaterial({ color: 0xfff2a8 }), gTren, [4.25, 0, 2.25], 12);
const quita = caja([0.9, 1.8, 0.6], [4.6, 0, 0.55], rojo, [0, rad(-30), 0]);
caja([6, 1.6, 0.25], [1.3, 0, 0.95], rojo);
const ruedas = [];
for (const x of [0.4, 1.7, 3.0]) for (const s of [-1, 1]) { const r = cil(0.55, 0.12, [x, s * 0.82, 0.62], rojo, 18); r.rotation.x = Math.PI / 2; ruedas.push(r); caja([0.9, 0.04, 0.08], [0, 0, 0.07], blanco, [0, 0, 0], r); }
caja([2.6, 2.0, 1.5], [-2.9, 0, 1.4], negro); caja([2.6, 2.0, 0.3], [-2.9, 0, 2.2], carbon);
const vidriosTren = [];
for (const cx of [-8.8, -17.6]) {
  caja([8, 2.3, 2.2], [cx, 0, 1.95], verde); caja([8.3, 2.5, 0.2], [cx, 0, 3.15], verdeOsc); caja([8, 2.32, 0.15], [cx, 0, 1.2], amarillo);
  for (let i = 0; i < 8; i++) { const w = caja([0.62, 0.06, 0.55], [cx - 3.3 + i * 0.94, -1.17, 2.2], luzVentana); vidriosTren.push(w); }
  texto('CANADIAN GOVERNMENT RAILWAYS', 0.11, '#ffd23a', { padre: gTren }).position.set(cx, -1.18, 1.55);
  for (const dx of [-2.8, 2.8]) for (const s of [-1, 1]) { const r = cil(0.4, 0.12, [cx + dx, s * 0.85, 0.48], negro, 14); r.rotation.x = Math.PI / 2; ruedas.push(r); }
}
const grietas = vidriosTren.map(() => figura(grietaTex, [1, 1, 1]));
const vidrioCae = Array.from({ length: 30 }, (_, i) => ({ m: figura(bolaTex, [0.9, 0.97, 1.2]), w: i % vidriosTren.length, dx: entre(-0.25, 0.25), v: entre(0.6, 1.3) }));
const humoTren = Array.from({ length: 10 }, (_, i) => ({ m: figura(bolaTex, [0.75, 0.74, 0.76]), f: i / 10 }));
const chispasFreno = Array.from({ length: 10 }, (_, i) => ({ m: figura(chispaTex), f: i / 10, r: i % 3 }));
// el hongo de humo, lejos, detrás de los árboles
const columna = Array.from({ length: 14 }, (_, i) => ({ m: figura(bolaTex, [0.36, 0.33, 0.34]), f: i / 14 }));
en(null);

// ============================== personajes ==============================
const C = personaje({ ropa: 'traje_marron', sombrero: 'pelo_marron', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato_marron' });         // Coleman
const J = personaje({ ropa: 'traje', sombrero: 'bombin', extras: ['barba_bigote_gris'], manos: 'mano_clara', calzado: 'zapato' });                // su jefe
const Mr = personaje({ ropa: 'capitan', sombrero: 'gorra_capitan', manos: 'mano_clara', calzado: 'zapato' });                                     // el marinero
const V1 = personaje({ ropa: 'vestido', sombrero: 'pelo_largo_marron', manos: 'mano_clara', calzado: 'zapato' });
const V2 = personaje({ ropa: 'campesino', sombrero: 'gorra_gris', extras: ['bigote'], manos: 'mano', calzado: 'bota' });
const V3p = personaje({ ropa: 'vestido_verde', sombrero: 'pelo_rodete_marron', manos: 'mano_clara', calzado: 'zapato' });
const N = personaje({ ropa: 'azul', sombrero: 'gorra_marron', manos: 'mano', calzado: 'bota', escala: 0.6 });
const T1 = personaje({ ropa: 'azul', sombrero: 'gorra_azul', manos: 'mano', calzado: 'bota' }), T2 = personaje({ ropa: 'rojo', sombrero: 'gorra_gris', manos: 'mano', calzado: 'bota' });
const Ag = personaje({ ropa: 'camisa', sombrero: 'gorra_gris', bufanda: 'roja', manos: 'mano', calzado: 'bota' });
const P1 = personaje({ ropa: 'vestido_verde', sombrero: 'pelo_largo_negro', manos: 'mano_clara', calzado: 'zapato' });
const P2 = personaje({ ropa: 'traje', sombrero: 'galera', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' });
const P3 = personaje({ ropa: 'vestido', sombrero: 'pelo_largo_rubio', manos: 'mano_clara', calzado: 'zapato', escala: 0.6 });
const TODOS = { C, J, Mr, V1, V2, V3p, N, T1, T2, Ag, P1, P2, P3 };
const DESF = { C: 0, J: 1.3, Mr: 2.6, V1: 3.9, V2: 5.2, V3p: 0.7, N: 2.0, T1: 3.3, T2: 4.4, Ag: 1.1, P1: 2.9, P2: 4.1, P3: 5.5 };
const TECLEA = (t, on = 1) => { const z = 0.16 + (on ? 0.05 * (Math.sin(t * 22) > 0.2 ? 1 : 0) : 0.05); return [POSES.quieto[0], [[0.27, 1.02], [0.52, 0.58], [0.50, z]]]; };
const REMA = (t, s) => { const a = Math.sin(t * 4 + s); return [[[-0.27, 1.02], [-0.5, 0.72 + 0.1 * a], [-0.35 - 0.2 * a, 0.45]], [[0.27, 1.02], [0.5, 0.72 + 0.1 * a], [0.35 + 0.2 * a, 0.45]]]; };

// ---------- cámara ----------
const IN = MX, VX = RX;
k.shots([
  // gancho: el barco arde detrás; Coleman sale corriendo… y vuelve a entrar
  { t: 0, pos: [1.0, -5.6, 2.15], look: [3.0, 4, 2.3], des: 0.4 },
  { t: 0.9, pos: [1.1, -4.6, 2.1], look: [2.6, 3, 2.0], des: 0.45 },
  { t: dosT - 0.1, pos: [0.5, 2.6, 2.3], look: [-2.2, PIER.y, 2.6], des: 0.35 },
  { t: volvT - 0.25, pos: [1.4, -4.4, 2.1], look: [3.6, 2.6, 1.6], des: 0.45 },
  // la gente mira el fuego (cámara en el muelle, mirando al pueblo)
  { t: c[1], pos: [0.5, 11.2, 2.25], look: [0.4, 2.0, 1.6], des: 0.4 },
  { t: c1barco - 0.1, pos: [-0.9, 8.4, 1.9], look: [-0.6, 5.2, 1.25], des: 0.6 },
  // el choque, mar adentro
  { t: c[2], pos: [-6, 14.5, 3.2], look: [-9, CANAL.y, 2.0], des: 0.3 },
  { t: chocT + 0.15, pos: [-4.0, 18.5, 4.2], look: [-7.5, 35, 1.6], des: 0.3 },
  { t: ardT - 0.05, pos: [-10.5, 26.5, 2.4], look: [-11, CANAL.y, 2.6], des: 0.5 },
  // la tripulación se va en el bote; el barco va solo al muelle
  { t: c[3], pos: [-16.5, 22.5, 2.0], look: [-17.5, 29, 1.0], des: 0.5 },
  { t: derivT - 0.15, pos: [1.5, 4.0, 2.5], look: [-6, 22, 2.4], des: 0.35 },
  { t: muelT - 0.1, pos: [1.0, 3.5, 2.3], look: [-3.0, PIER.y, 2.4], glide: true, des: 0.35 },
  // la gente sale a mirar
  { t: c[4], pos: [1.6, 9.8, 2.15], look: [0.6, 2.2, 1.5], des: 0.4 },
  { t: ventT - 0.25, pos: [-1.6, 4.2, 2.6], look: [-4.3, -0.4, 3.4], des: 0.6 },
  // adentro: la oficina
  { t: c[5], pos: [IN + 0.4, -4.6, 2.2], look: [IN - 0.2, 3.0, 1.65], cut: true, des: 0.4 },
  { t: enfT - 0.3, pos: [IN + 1.6, -1.3, 2.1], look: [IN - 1.3, FY + 2, 2.0], des: 0.5 },
  // el marinero entra
  { t: c[6], pos: [IN - 1.3, -3.2, 2.15], look: [IN - 2.6, 2.0, 1.6], des: 0.45 },
  { t: expl6T - 0.1, pos: [IN + 0.2, -0.7, 2.1], look: [IN + 0.05, 2.8, 1.9], des: 0.7 },
  { t: explotarT - 0.1, pos: [IN + 1.6, -2.2, 2.1], look: [IN + 1.5, 2.5, 1.6], des: 0.5 },
  // salen corriendo
  { t: c[7], pos: [0.2, -4.4, 2.15], look: [3.0, 3.0, 1.6], cut: true, des: 0.45 },
  { t: jefeT - 0.05, pos: [1.4, -4.2, 2.1], look: [3.2, 1.0, 1.5], des: 0.5 },
  // se acuerda del tren: el pizarrón
  { t: c[8], pos: [1.2, -2.6, 2.1], look: [3.2, 1.0, 1.6], des: 0.55 },
  { t: nueveT - 0.2, pos: [PIZ.x - 0.2, PIZ.y - 2.2, 1.75], look: [PIZ.x, PIZ.y, 1.4], foco: 2.2, des: 1.6 },
  // el tren de los trescientos
  { t: c[9], pos: [VX - 9, -5.5, 1.9], look: [VX - 8, VY, 2.0], cut: true, des: 0.4 },
  { t: pasajT - 0.1, pos: [VX - 6.5, -5.2, 2.2], look: [VX - 6.5, VY, 2.1], des: 0.4 },
  { t: ladoT - 0.1, pos: [VX + 7, -6.5, 2.3], look: [VX + 8, VY, 2.2], glide: true, des: 0.4 },
  // vuelve solo al telégrafo
  { t: c[10], pos: [IN + 1.4, -4.2, 2.2], look: [IN - 1.0, 2.6, 1.6], cut: true, des: 0.4 },
  { t: telegT - 0.3, pos: [IN + 0.3, -1.4, 2.0], look: [IN + 0.1, 2.6, 1.5], des: 0.55 },
  // la llave, el cable que sale por la ventana
  { t: c[11], pos: [KEY.x + 0.15, KEY.y - 1.05, 1.28], look: [KEY.x, KEY.y, 0.9], foco: 1.1, des: 2.2 },
  { t: lineaT - 0.1, pos: [IN - 0.2, -0.9, 2.3], look: [IN - 0.6, FY, 2.4], des: 0.6 },
  // el mensaje en la libreta
  { t: c[12], pos: [PAD.x + 0.05, PAD.y - 1.0, 1.45], look: [PAD.x, PAD.y, 1.18], foco: 1.0, des: 2.2 },
  { t: llamasT - 0.1, pos: [PAD.x - 0.1, PAD.y - 0.85, 1.3], look: [PAD.x, PAD.y, 1.1], foco: 0.85, des: 2.2 },
  { t: explot12T - 0.15, pos: [IN + 0.05, 0.4, 2.1], look: [IN + 0.05, 2.8, 1.95], des: 1.0 },
  // el fuego crece en la ventana
  { t: c[13], pos: [IN + 1.7, -0.9, 2.1], look: [IN - 0.6, FY + 1, 2.2], des: 0.6 },
  // el último mensaje
  { t: c[14], pos: [IN - 0.25, 0.55, 2.05], look: [IN + 0.05, 2.8, 1.92], des: 1.0 },
  { t: adiosT - 0.25, pos: [PAD.x + 0.05, PAD.y - 0.95, 1.3], look: [PAD.x, PAD.y, 1.05], foco: 0.95, des: 2.2 },
  // el reloj… y la explosión
  { t: c[15], pos: [RELOJ.x - 0.1, RELOJ.y - 1.9, RELOJ.z - 0.1], look: [RELOJ.x, RELOJ.y, RELOJ.z], foco: 1.9, des: 2.0 },
  { t: explotaT - 0.06, pos: [-3.2, -12.5, 2.6], look: [-1.2, 10, 5.5], cut: true, des: 0.3 },
  // las ruinas
  { t: c[16] + 0.15, pos: [2.0, -8.5, 2.5], look: [0.5, 4, 2.6], des: 0.35 },
  { t: murT - 0.1, pos: [0.5, -9.5, 2.4], look: [-6.5, -4, 1.2], des: 0.4 },
  { t: c[17], pos: [ES.x - 2.8, -1.5, 2.2], look: [ES.x - 0.6, 5.5, 1.2], des: 0.45 },
  { t: escT - 0.25, pos: [LLAVE_R.x + 0.4, LLAVE_R.y - 2.0, 1.55], look: [LLAVE_R.x, LLAVE_R.y, 0.62], foco: 2.15, des: 1.4 },
  // el mensaje llegó: la señal y el tren que frena
  { t: c[18], pos: [VX + 0.5, -2.5, 2.4], look: [VX + 3, POSTE_Y, 4.6], cut: true, des: 0.35 },
  { t: frenanT - 0.15, pos: [VX - 1, -10, 2.2], look: [VX + 2, VY, 1.8], des: 0.35 },
  // a seis kilómetros, los vidrios
  { t: c[19], pos: [VX + 5.5, -4.8, 2.1], look: [VX + 4.2, VY, 1.7], des: 0.4 },
  { t: vidT - 0.2, pos: [VX - 6.5, 0.4, 2.3], look: [VX - 7.8, VY, 2.1], des: 0.6 },
  // el remate: miran el humo a lo lejos
  { t: c[20] - 0.05, pos: [VX + 5.0, -5.4, 2.0], look: [VX + 4.4, 0.5, 2.6], foco: 7.0, des: 0.5 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('¡A 200 METROS!', 2.5, c[1] - 0.05, 80);
grande('Halifax · 1917', c[16] + 0.2, murT - 0.1, 76);
grande('A 6 KM', seisT - 0.1, vidT - 0.25, 90);
tag({ text: 'Mont-Blanc', en: () => mundo.localToWorld(gMB.position.clone().add(V3(1, 0, 4.6))), off: [0, -150], from: c[2] + 0.2, to: chocT + 0.1 });
tag({ text: 'Explosivos', en: () => mundo.localToWorld(gMB.position.clone().add(V3(2.5, 0, 2.8))), off: [160, -200], from: derivT, to: c[4] - 0.1 });
tag({ text: 'Estación de trenes', en: [IN + 0.4, 4.3, 3.6], off: [0, -60], from: c[5] + 0.15, to: enfT - 0.35 });
tag({ text: 'Su jefe', en: () => J.punto(0, 1.95), off: [-140, -150], from: jefeT - 0.05, to: c[8] - 0.1 });
tag({ text: 'Tren Nº 10', en: () => mundo.localToWorld(gTren.position.clone().add(V3(-0.5, 0, 3.4))), off: [0, -140], from: c[9] + 0.2, to: pasajT - 0.15 });
tag({ text: '≈300 pasajeros', en: () => mundo.localToWorld(gTren.position.clone().add(V3(-8.8, 0, 3.4))), off: [0, -150], from: pasajT, to: c[10] - 0.1 });
tag({ text: '+1.700 muertos', en: [-7.6, -5.5, 2.4], off: [0, -320], from: murT + 0.2, to: c[17] - 0.1 });

// ---------- sonidos ----------
sfx(0.05, 'hiss', 0.35); sfx(volvT, 'step', 0.4);
sfx(CRASH, 'clang', 0.7); sfx(CRASH + 0.05, 'thud', 0.5); sfx(ardT + 0.05, 'puff', 0.5); sfx(abanT, 'splash', 0.35);
sfx(c[6] + 0.1, 'thud', 0.4); sfx(explotarT, 'tap', 0.4);
sfx(nueveT, 'tap', 0.5); sfx(c[9] + 0.1, 'roll', 0.5);
for (let t = tecleaT; t < c[15] - 0.3; t += 0.85) if (t < c[13] || t > agregaT + 0.8) sfx(t, 'tap', 0.28);
sfx(explotaT - 0.03, 'riser_to', 0.9); sfx(EXT, 'boom', 0.95); sfx(EXT + 0.15, 'thud', 0.6);
sfx(desapT, 'thud', 0.35); sfx(c[18] + 0.9, 'clang', 0.45); sfx(frenanT, 'hiss', 0.5); sfx(vidT + 0.05, 'tap', 0.55); sfx(vidT + 0.15, 'thud', 0.35);
k.destello(EXT, 0.75, '#fff3c4', 1); k.sacudir(EXT, 0.25, 1.1); k.sacudir(CRASH, 0.06, 0.4);

// ============================== línea de tiempo ==============================
const oculto = { visible: false }, m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(), p4 = new THREE.Vector3();
const fuera = (...ms) => ms.flat().forEach(m => { m.visible = false; });
/** Dónde está el Mont-Blanc: mar adentro hasta el choque, a la deriva durante "va solo", en el muelle después. */
function posMB(t) { if (t >= c[2] && t < c[3]) return CANAL.clone(); if (t >= c[3] && t < c[4]) { const u = prog(t, derivT - 0.6, muelT + 0.4); return CANAL.clone().lerp(PIER, u); } return PIER.clone(); }
const ardiendo = t => t < c[2] || t >= CRASH;
const minutos = t => t < c[5] ? 57 : lerp(57.5, 64, clamp01((t - c[5]) / (cuatroT - c[5]))) + (t > cuatroT ? 0 : 0);

k.run(t => {
  const cx = camera.position.x, enPuerto = Math.abs(cx) < 30, enOf = Math.abs(cx - MX) < 30, enVia = Math.abs(cx - RX) < 30;
  gPuerto.visible = enPuerto; gOficina.visible = enOf; gVia.visible = enVia;
  const pose = {};
  const pon = (n, p) => { pose[n] = p; };
  fuera(fuegoBarco.map(x => x.m), humoBarco.map(x => x.m), chispasChoque.map(x => x.m), fuegos, hongo.map(x => x.m), humoRuina.map(x => x.m), llamasRuina.map(x => x.m),
    pulsosCab.map(x => x.m), fuegoV.map(x => x.m), humoV.map(x => x.m), pulsosVia.map(x => x.m), grietas, vidrioCae.map(x => x.m), humoTren.map(x => x.m), chispasFreno.map(x => x.m), columna.map(x => x.m));

  // ======================= PUERTO =======================
  if (enPuerto) {
    mecer(t);
    espuma.forEach(m => { const d = m.userData; m.position.set(d.x + ((t * d.v + d.f) % 6) - 3, d.y, -0.3); });
    const ruina = t >= EXT + 0.12; gIntacto.visible = !ruina; gRuina.visible = ruina; galpon.forEach(m => { m.visible = !ruina; });
    const pm = posMB(t); gMB.position.copy(pm); gMB.visible = t < EXT + 0.05; gMB.rotation.x = 0.015 * Math.sin(t * 1.1); gMB.rotation.y = 0.02 * Math.sin(t * 0.9);
    // el Imo: aparece para el choque y queda trabado
    const enChoque = t >= c[2] && t < c[3] + 0.5; gImo.visible = enChoque;
    if (enChoque) { const u = lin(t, c[2] - 0.3, CRASH), rebote = t > CRASH ? 0.6 * Math.sin(Math.min(1, (t - CRASH) / 0.8) * Math.PI) : 0; const e = 1 - (1 - u) * (1 - u); gImo.position.set(lerp(8.0, -1.54, e) + rebote * 0.95, lerp(30.2, 33.12, e) - rebote * 0.3, 0); }
    if (enChoque) chispasChoque.forEach((s, i) => { const u = (t - CRASH - (i % 3) * 0.03) / 0.6; ver(s.m, u > 0 && u < 1, CANAL.x + 6.4 + Math.cos(s.a) * s.v * u, CANAL.y - 1.6, 1.6 + Math.sin(s.a) * s.v * 0.6 * u + 1.2 * u - 2 * u * u, 0.4 * (1 - u) + 0.1); s.m.material.rotation = t * 8; });
    // el fuego del Mont-Blanc: crece desde el choque
    if (gMB.visible && ardiendo(t)) {
      const crece = t < c[2] ? 1 : clamp01(0.25 + (t - CRASH) / 6) * (t < c[3] ? back(lin(t, CRASH, CRASH + 0.4)) : 1);
      fuegoBarco.forEach(f => llamaEn(f.m, t, pm.x + f.x, pm.y + f.y - 0.2, 1.95, f.k * crece, f.f));
      humoBarco.forEach((h, i) => { const u = ((t * 0.14) + h.f) % 1; ver(h.m, true, pm.x + h.dx - 3 * u, pm.y + 1 + 2 * u, 3 + 13 * u * crece, h.r * (0.8 + 2.6 * u) * (0.5 + 0.5 * crece), undefined, 0.85 * (1 - u * u)); });
    }
    bote.visible = t >= c[3] && t < c[4];
    if (bote.visible) { const u = (t - c[3]) / 4; bote.position.set(CANAL.x - 3 - 3.5 * u, CANAL.y - 6.5 - 2.5 * u, -0.18 + 0.05 * Math.sin(t * 3)); remos.forEach((r, i) => { r.rotation.z = 0.4 * Math.sin(t * 4 + i * Math.PI); });
      pon('T1', { x: bote.position.x - 0.55, y: bote.position.y, alto: -0.35, cara: 'sorpresa', brazos: REMA(t, 0), escala: 0.75 }); pon('T2', { x: bote.position.x + 0.55, y: bote.position.y + 0.05, alto: -0.35, cara: 'triste', brazos: REMA(t, 1), escala: 0.75 }); }
    // la explosión
    explosion(t, EXT, EXC, 10, fuegos);
    if (t > EXT - 0.05) {
      ESC.forEach((e, i) => { let dt = t - EXT; const u = Math.max(dt, 0), z = EXC.z + e.vz * u - 4.9 * u * u;
        p4.set(EXC.x + e.vx * u, EXC.y + e.vy * u, Math.max(e.s * 0.5, z)); q4.setFromEuler(new THREE.Euler(e.r + e.w * u, e.r * 2, e.r)); s4.setScalar(dt < 0 ? 0.0001 : e.s); escombro.setMatrixAt(i, m4.compose(p4, q4, s4)); });
      escombro.instanceMatrix.needsUpdate = true; escombro.visible = true;
      hongo.forEach((h, i) => { const u = clamp01((t - EXT - 0.2) / 7), r = (2 + 7 * u) * (0.7 + 0.3 * ((i * 7) % 5) / 4), sube = 4 + 30 * Math.sqrt(u) * (i % 2 ? 1 : 0.75);
        ver(h.m, t > EXT + 0.15, EXC.x + Math.cos(h.a) * r * 0.7, EXC.y + 4 + Math.sin(h.a) * 2, sube + Math.sin(h.a * 1.3) * r * 0.4, r * 2.2, r * 2.2, 0.92); });
    } else escombro.visible = false;
    if (ruina) {
      llamasRuina.forEach(f => llamaEn(f.m, t, f.x, f.y, 0.3, Math.hypot(f.x - LLAVE_R.x, f.y - LLAVE_R.y) < 2.2 ? 0 : f.k * popIn(t, EXT + 0.3, END + 9, 0.35), f.f));
      humoRuina.forEach((h, i) => { const u = ((t - EXT) * 0.12 + h.f) % 1; ver(h.m, true, h.x - 1.5 * u, h.y, 1 + 10 * u, h.r * (0.8 + 2 * u), undefined, 0.75 * (1 - u * u)); });
    }
    // ---- personajes en la calle ----
    const sale = (t0, dx = 0, dy = 0) => camina(t, t0, t0 + 2.4, PUERTA.x + dx, PUERTA.x - 3.0 + dx, PUERTA.y - 0.6 + dy);
    if (t < c[1]) {                                         // gancho: salen corriendo y él vuelve
      if (t < volvT - 0.15) pon('C', { ...camina(t, -1.2, volvT - 0.15, PUERTA.x - 0.2, 2.2, 0.4), cara: 'sorpresa' });
      else if (t < c[1] - 0.2) pon('C', { ...camina(t, volvT - 0.15, c[1] - 0.2, 2.2, PUERTA.x - 0.05, 0.4 + 3.0 * prog(t, volvT - 0.15, c[1] - 0.2)), y: lerp(0.4, PUERTA.y - 0.35, prog(t, volvT - 0.15, c[1] - 0.2)), cara: 'serio' });
      pon('J', { ...camina(t, -3.6, c[1], PUERTA.x + 0.6, -2.2, -1.2), cara: 'sorpresa', ...(t > volvT ? { brazos: SENALA_IZQ } : {}) });
    } else if ((t >= c[1] && t < c[2]) || (t >= c[4] && t < c[5])) {    // la gente mira
      const mira = t >= c[4], aplaude = 0.5 + 0.5 * Math.sin(t * 7);
      pon('V2', { x: -1.35, y: 5.6, cara: 'sorpresa', brazos: mira ? 'senala' : 'jarras' });
      pon('N', { x: 0.0, y: 6.2, escala: 0.6, cara: 'feliz', brazos: mezclar(POSES.saludo, ARRIBA, aplaude * (mira ? 1 : 0.3)), alto: hop(t, (mira ? c[4] : c[1]) + 0.5, 0.15) });
      pon('V3p', { x: 1.4, y: 5.2, cara: mira ? 'sorpresa' : 'sonrisa', brazos: mira ? TAPA : 'quieto' });
      if (mira) pon('V1', { x: -4.35, y: -0.4, alto: 2.56, cara: 'sorpresa', brazos: mezclar(POSES.quieto, TAPA, prog(t, ventT - 0.3, ventT)) });
    } else if (t >= c[7] && t < c[9]) {                       // salen corriendo; él frena ante el pizarrón
      if (t < c[8] + 0.2) pon('C', { ...camina(t, c[7] - 0.15, c[8] + 0.2, PUERTA.x - 0.2, 2.9, 0.4), cara: 'sorpresa' });
      else pon('C', { x: 2.9, y: 0.4, cara: t > nueveT - 0.1 ? 'sorpresa' : 'serio', brazos: mezclar(POSES.quieto, POSES.senala, prog(t, acuT, acuT + 0.3)), alto: hop(t, acuT, 0.1), ladeo: -6 });
      pon('J', { ...camina(t, c[7] - 1.1, c[8] + 1.4, PUERTA.x + 0.5, -2.6, -0.9), cara: 'sorpresa' });
    } else if (t >= c[17] && t < c[18]) { /* ruinas: sin gente */ }
  }

  // ======================= OFICINA =======================
  if (enOf) {
    lampara.rotation.y = 0.05 * Math.sin(t * 1.3);
    const min = minutos(t); agujaM.rotation.y = (min / 60) * 2 * Math.PI; agujaH.rotation.y = ((8 + min / 60) / 12) * 2 * Math.PI;
    const tapping = (t >= tecleaT - 0.1 && t < agregaT - 0.1) || (t >= agregaT + 0.6 && t < cuatroT);
    const k22 = tapping && Math.sin(t * 22) > 0.2; palanca.rotation.y = k22 ? rad(5) : 0; brazoRec.position.z = TOP + 0.19 - (k22 ? 0.02 : 0);
    // la libreta: aparecen las líneas del mensaje
    const apar = [frenenT, at('barco', c[12]), llamasT - 0.1, explot12T - 0.2, adiosT - 0.1];
    lineasPad.forEach((m, i) => { m.visible = t >= apar[i] && t >= c[11]; });
    gPad.visible = !(t >= explot12T - 0.15 && t < adiosT - 0.25);
    pulsosCab.forEach((p, i) => { const u = (t * 0.7 + p.f) % 1; const q = puntoCab(u); ver(p.m, tapping, q.x, q.y - 0.05, q.z + 0.06, 0.16, 0.08); });
    // el barco que arde por la ventana: cada vez más fuego
    const crece = clamp01(0.35 + (t - c[5]) / 22);
    fuegoV.forEach(f => llamaEn(f.m, t, f.x, VB.y - 1.4, 1.9, f.k * crece, f.f));
    humoV.forEach(h => { const u = ((t * 0.12) + h.f) % 1; ver(h.m, true, VB.x - 3 * u, VB.y + 1, 3 + 18 * u * crece, h.r * (0.8 + 2.2 * u), undefined, 0.85 * (1 - u * u)); });
    if (t >= c[5] && t < c[7]) {                             // trabaja; entra el marinero
      const susto = t > marT + 0.3;
      pon('C', { x: DESK.x + 0.05, y: DESK.y + 0.75, cara: susto ? 'sorpresa' : 'normal', brazos: susto ? mezclar(TECLEA(t, 0), ARRIBA, prog(t, expl6T - 0.2, expl6T + 0.1)) : TECLEA(t, 1), alto: hop(t, expl6T, 0.14) });
      pon('J', { x: MX + 2.6, y: 2.2, cara: susto ? 'sorpresa' : 'canchero', brazos: susto ? TAPA : 'jarras', alto: hop(t, explotarT, 0.12) });
      if (t > c[6] - 0.2) pon('Mr', t < marT + 0.4 ? { ...camina(t, c[6] - 0.2, marT + 0.4, MX - 5.4, MX - 2.6, 0.4), cara: 'enojado' }
        : { x: MX - 2.6, y: 0.4, cara: 'enojado', brazos: mezclar(POSES.senala, ARRIBA, 0.5 + 0.5 * Math.sin(t * 6)), alto: 0.05 * Math.abs(Math.sin(t * 9)) });
    } else if (t >= c[10] && t < explotaT) {                // vuelve solo y teclea
      const llega = sientaT;
      if (t < llega) pon('C', { ...camina(t, c[10] - 0.3, llega, MX - 4.6, DESK.x + 0.05, DESK.y + 0.75), cara: 'serio' });
      else {
        const ult = t >= c[14], cara = t >= ultimoT ? (t > muchT ? 'triste' : 'serio') : t >= c[13] ? 'neutro' : 'serio';
        pon('C', { x: DESK.x + 0.05, y: DESK.y + 0.75, cara, brazos: TECLEA(t, tapping ? 1 : 0), inclina: ult ? -3 : 0, ladeo: t >= c[13] && t < c[14] ? -12 : 0 });
      }
    }
  }

  // ======================= VÍA =======================
  if (enVia) {
    mecer(t);
    // el tren: corre en "trae casi trescientos"; llega frenando en "los trenes frenan" y queda parado
    let fx = -999, vel = 0;
    if (t >= c[9] && t < c[10]) { fx = RX - 6 + 6 * (t - c[9]); vel = 6; }
    else if (t >= c[18]) { const tS = frenanT + 1.6, tA = c[18] - 0.4, a = 2 * 40 / ((tS - tA) ** 2), u = Math.max(0, tS - t); fx = RX + 9.5 - a * u * u / 2; vel = a * u; }
    gTren.visible = fx > -900; gTren.position.set(fx - 4.6, VY, 0.3 + (vel > 0.5 ? 0.01 * Math.sin(t * 30) : 0));
    ruedas.forEach(r => { r.rotation.y = -fx / 0.5; });
    if (gTren.visible) {
      humoTren.forEach((h, i) => { const u = ((t * (vel > 0.5 ? 1.4 : 0.5)) + h.f) % 1; ver(h.m, true, gTren.position.x + 3.6 - vel * 0.35 * u - 1.2 * u, VY + 0.3, 3.4 + 2.4 * u, 0.5 + 1.6 * u, undefined, 0.8 * (1 - u)); });
      const frena = t >= frenanT - 0.4 && vel > 0.5;
      chispasFreno.forEach((s, i) => { const u = (t * 3 + s.f) % 1; ver(s.m, frena, gTren.position.x + [0.4, 1.7, 3.0][s.r] - 0.5 * u, VY - 0.9, 0.3 + 0.3 * u, 0.25 * (1 - u)); s.m.material.rotation = t * 9; });
      // los vidrios que se rompen (a 6 km llega la onda)
      const rotos = t >= vidT + 0.1;
      grietas.forEach((g, i) => { const w = vidriosTren[i], p = w.getWorldPosition(new THREE.Vector3()); const lp = mundo.worldToLocal(p); ver(g, rotos && i % 2 === 0 || (rotos && i % 3 === 0), lp.x, lp.y - 0.06, lp.z, 0.55 * back(lin(t, vidT + 0.1 + (i % 4) * 0.03, vidT + 0.35))); });
      vidrioCae.forEach((v, i) => { const w = vidriosTren[v.w * 2 % vidriosTren.length], lp = mundo.worldToLocal(w.getWorldPosition(new THREE.Vector3())), u = (t - vidT - 0.1) * v.v; ver(v.m, u > 0 && u < 1, lp.x + v.dx, lp.y - 0.2 - 0.6 * u, lp.z - 2 * u * u, 0.07); });
    }
    // el mensaje viaja por el cable y llega a Rockingham: baja la señal
    const viaja = t >= c[18] - 0.2 && t < frenanT + 0.6;
    pulsosVia.forEach((p, i) => { const u = (t * 0.55 + p.f) % 1; ver(p.m, viaja, RX + lerp(-58, 5, u), POSTE_Y - 0.15, 8.25 - 0.4 * Math.sin(u * Math.PI * 4) * 0 - 0.2, 0.55, 0.28); });
    const baja = prog(t, c[18] + 0.8, c[18] + 1.15); brazoSen.rotation.y = t >= c[18] ? lerp(rad(45), 0, baja) : rad(45);
    if (t >= c[18] && t < c[19]) {
      pon('Ag', { x: SEN.x + 0.7, y: SEN.y + 0.2, alto: ANDEN_Z, cara: t > c[18] + 0.8 ? 'serio' : 'sorpresa', brazos: mezclar(POSES.saludo, ARRIBA, baja), alto: ANDEN_Z + hop(t, c[18] + 0.8, 0.12) });
    }
    if (t >= c[19]) {                                          // los pasajeros, en el andén
      const susto = t > vidT + 0.1, mira = t >= c[20] - 0.1;
      pon('P1', { x: RX + 5.6, y: VY - 2.1, cara: mira ? 'triste' : susto ? 'sorpresa' : 'normal', brazos: mira ? TAPA : susto ? OIDOS : 'quieto', alto: hop(t, vidT + 0.12, 0.15) });
      pon('P2', { x: RX + 3.6, y: VY - 2.4, cara: mira ? 'serio' : susto ? 'sorpresa' : 'normal', brazos: mira ? SENALA_IZQ : susto ? ARRIBA : 'jarras', alto: hop(t, vidT + 0.15, 0.15) });
      pon('P3', { x: RX + 4.6, y: VY - 2.0, escala: 0.6, cara: mira ? 'triste' : susto ? 'sorpresa' : 'normal', brazos: susto ? TAPA : 'quieto', alto: hop(t, vidT + 0.2, 0.18) });
      const u = clamp01((t - EXT - 1) / 14);
      columna.forEach((h, i) => { const r = (5 + 10 * u) * (0.7 + 0.3 * ((i * 7) % 5) / 4), z = 4 + (40 + 30 * u) * (i / 14); ver(h.m, true, RX - 34 + Math.sin(i * 2.3) * r * 0.5, 160, z, r * 2.2 * (i > 10 ? 1.6 : 1), r * 2.2, 0.9); });
    }
  }

  // ---- posar ----
  for (const n in TODOS) { const q = pose[n], P = TODOS[n]; if (!q) { P.posar(oculto); continue; } P.posar(vivo(q, t, DESF[n])); }
});
