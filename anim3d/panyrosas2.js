// "Despedirse de sus HIJOS era lo más duro… y eso les ganó la huelga" (historia, @lavozdelaburo, lote lvdl-1b, rehecho de 'panyrosas').
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba. Lawrence, invierno de 1912.
// Decorados, lado a lado en x:
//   ESTACIÓN (0): andén nevado, el vagón de madera de frente (con los chicos en las ventanas), la estación de ladrillo detrás.
//                 La despedida, la policía que separa a madres e hijos (empujones, sin sangre), los periodistas, el regreso.
//   FÁBRICA (60): la calle nevada frente a la tejeduría: portón, capataz, tablero de horas, mangueras e hielo, y a la derecha
//                 la puerta del conventillo con la olla vacía.
//   CASA (120):   la casa de la familia solidaria de otra ciudad: mesa con sopa y pan, estufa de hierro.
//   CONGRESO (180): la audiencia, con una nena de la huelga declarando.
// Época: nada de autos, semáforos, aires ni carteles luminosos (no se usa kitCiudad ni las filas al azar de 'calle').
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, relleno, hop, vivo, habla, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';

const k = await montar('panyrosas2', { sol: { rx: -40, rz: 20, energia: 6.2, color: [1.0, 0.95, 0.88] }, cieloSat: 1.1, cieloTinte: [0.92, 1.0, 1.06], niebla: [[0.92, 0.94, 0.98], 0.006] });
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, caja, cil, liso, toon, plano, texto, personaje, en } = L;
const azar = rng(1912), entre = (a, b) => a + (b - a) * azar(), de = l => l[Math.floor(azar() * l.length)];
const XA = 0, XB = 60, XD = 120, XE = 180;

// ---------- tiempos ----------
const hijosT = at('hijos', c[0]);
const rieT = at('rie', c[1]), vuelvenT = at('vuelven', c[1]);
const dosT = at('dos', c[2]), descontoT = at('desconto', c[2]);
const veinteT = at('veinte', c[3]), telaresT = at('telares', c[3]);
const manguerasT = at('mangueras', c[4]), hieloT = at('hielo', c[4]);
const comidaT = at('comida', c[5]), hambreT = at('hambre', c[5]);
const trenT = at('tren', c[6]);
const comerT = at('comer', c[7]);
const abuelaT = at('abuela', c[8]), techoT = at('techo', c[8]);
const prohibenT = at('prohiben', c[9]);
const estacionT = at('estacion', c[10]);
const policiaT = at('policia', c[11]), empujonesT = at('empujones', c[11]), separanT = at('separan', c[11]);
const periodistasT = at('periodistas', c[12]), paisT = at('pais', c[12]);
const declararT = at('declarar', c[13]);
const sueldosT = at('sueldos', c[14]), capatazT = at('capataz', c[14]), aumentoT = at('aumento', c[14]);
const duroT = at('duro', c[15]), ganoT = at('gano', c[15]);

// ---------- materiales ----------
const [tablas, revoque, ladrillo, adoquin, maderaOsc, ladrilloE] = await Promise.all([
  L.pbr('brown_planks_05', 0.5), L.pbr('beige_wall_001', 0.35, [1.5, 1.38, 1.15]), L.pbr('brick_wall_001', 0.35, [1.35, 1.1, 0.95]),
  L.pbr('cobblestone_01', 0.8, [1.15, 1.15, 1.2]), L.pbr('brown_planks_05', 0.6, [0.75, 0.6, 0.5]), L.pbr('brick_wall_001', 0.4, [1.5, 1.25, 1.1])]);
const nieveM = toon([0.86, 0.90, 0.97], 0.86), nieveB = toon([0.95, 0.97, 1.0], 0.9);
const madera = toon([0.45, 0.27, 0.13], 0.7), maderaC = toon([0.66, 0.46, 0.26], 0.75), negro = toon([0.06, 0.06, 0.07], 0.7);
const hierro = liso([0.07, 0.07, 0.08], 0.45), bronce = toon([0.95, 0.72, 0.22], 0.75), crema = toon([0.96, 0.92, 0.80], 0.85);
const granate = toon([0.42, 0.10, 0.08], 0.72), granateO = toon([0.28, 0.06, 0.05], 0.72), verdeO = toon([0.12, 0.22, 0.16], 0.8);
const piedra = toon([0.55, 0.53, 0.50], 0.8), interiorV = toon([0.36, 0.22, 0.13], 0.75), techoM = plano([0.86, 0.84, 0.78], false);
const vidrioF = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25), luzV = liso([1, 0.85, 0.55], 0.4, [1.0, 0.8, 0.45], 1.2);
const azulH = [0.65, 0.82, 1.25];
await L.cargarPiezas();
const R = await relleno(L, ['casa', 'taller'], 23);
const I = kitInterior(L, R);
const { bolaTex, llamaTex, chispaTex, figura, ver, llamaEn, manoMundo } = efectos(L);

/** Cartel con el texto ajustado al ancho, que mira a -y. */
function cartel(x, y, z, w, h, txt, fondo, color, alto = 0.2, familia) {
  caja([w, 0.04, h], [x, y, z], fondo); const t = texto(txt, alto, color, { ancho: w - 0.12, familia }); t.position.set(x, y - 0.03, z); return t;
}
/** Farol de gas (poste de hierro y farol de vidrio), con un poco de nieve arriba. */
function farol(x, y, z = 0) {
  cil(0.06, 3.6, [x, y, z + 1.8], hierro, 10); caja([0.34, 0.34, 0.5], [x, y, z + 3.85], luzV); caja([0.42, 0.42, 0.06], [x, y, z + 4.12], hierro);
  cil(0.12, 0.12, [x, y, z + 4.2], hierro, 10); caja([0.4, 0.4, 0.05], [x, y, z + 4.18], nieveB);
}
/** Montoncitos de nieve (medias esferas aplastadas) en el rectángulo dado. */
function montones(x0, y0, x1, y1, n, z = 0) {
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), nieveB);
    const r = entre(0.25, 0.6); m.scale.set(r * entre(1, 1.8), r, r * entre(0.25, 0.45)); m.rotation.x = Math.PI / 2; m.rotation.order = 'XZY';
    m.position.set(entre(x0, x1), entre(y0, y1), z); m.castShadow = false; m.receiveShadow = true; L.mundo.add(m); }
}
/** Nieve que cae (copos de dibujo blancos) en una caja alrededor de [x, y]. Devuelve la función que la mueve. */
function nevada(g, X, Y0, Y1, an = 9, n = 900) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), fog: false }), n);
  m.frustumCulled = false; g.add(m);
  const cop = Array.from({ length: n }, () => [X + entre(-an / 2, an / 2), entre(Y0, Y1), entre(0, 7.5), entre(0, 6.28), entre(0.6, 1.0)]);
  const o = new THREE.Object3D();
  return t => { const cam = mundo.worldToLocal(L.camera.position.clone());
    cop.forEach((p, i) => { o.position.set(p[0] + 0.25 * Math.sin(t * 0.8 + p[3]), p[1], ((p[2] - t * 0.75 * p[4]) % 7.5 + 7.5) % 7.5); o.scale.setScalar(o.position.distanceTo(cam) < 1.6 ? 0.0001 : p[4]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true; };
}
/** Reloj de pared (caja de madera, esfera crema) que mira a -y. */
function reloj(x, y, z, r = 0.3) {
  const cara = new THREE.Mesh(new THREE.CircleGeometry(r, 32), plano([0.97, 0.94, 0.84])); cara.rotation.x = Math.PI / 2; cara.position.set(x, y - 0.06, z); L.mundo.add(cara);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 32), madera); aro.rotation.x = Math.PI / 2; aro.position.set(x, y - 0.06, z); L.mundo.add(aro);
  caja([0.03, 0.01, r * 0.55], [x, y - 0.08, z + r * 0.27], negro); caja([r * 0.75, 0.01, 0.03], [x + r * 0.37, y - 0.08, z], negro);
}
const pintar = c3 => toon(c3, 0.8);

// ============================== ESTACIÓN (0) ==============================
const gA = en(new THREE.Group()); mundo.add(gA);
const YV = 5.0;                                                       // cara del vagón que mira a cámara
caja([40, 14, 0.2], [XA, -2.5, -0.1], nieveM);                        // andén nevado
caja([40, 0.5, 0.28], [XA, 4.45, 0.1], piedra);                       // borde del andén
caja([40, 4, 0.1], [XA, 6.6, -0.07], toon([0.30, 0.28, 0.27], 0.85)); // balasto
for (let x = -20; x < 20; x += 0.7) caja([0.22, 2.6, 0.1], [XA + x, 6.3, 0.0], madera);
for (const y of [5.6, 7.0]) caja([40, 0.08, 0.12], [XA, y, 0.1], hierro);
R.suelo([XA - 6, -4, XA + 6, 4.1], { hojas: 7, papeles: 0.04, piedras: 1.2, colores: [[0.97, 0.98, 1.0], [0.9, 0.93, 0.98], [0.85, 0.88, 0.95]] });
montones(XA - 6, -3, XA - 2.2, 4, 7); montones(XA + 2.4, -3, XA + 6, 4, 7);
// la estación de ladrillo detrás del tren, con su cartel y el reloj
caja([30, 4, 9.5], [XA, 12, 4.75], ladrilloE);
caja([30.6, 0.6, 0.35], [XA, 9.9, 9.5], piedra); caja([30.4, 0.5, 0.14], [XA, 9.85, 9.75], nieveB);
for (const x of [-9, -6, -3, 3, 6, 9]) { caja([1.2, 0.1, 1.8], [XA + x, 9.96, 5.1], vidrioF); caja([1.5, 0.3, 0.1], [XA + x, 9.85, 4.12], nieveB); }
cartel(XA, 9.93, 6.5, 4.6, 0.8, 'LAWRENCE', verdeO, '#f1e3b5', 0.5);
reloj(XA, 9.95, 7.9, 0.4);
farol(XA - 3.3, 3.7); farol(XA + 3.6, 3.7);
// equipaje y banco en el andén
R.poner('wooden_crate_01', [XA - 2.4, 3.7, 0], 0.2); R.poner('wooden_crate_02', [XA - 2.4, 3.7, 0.62], 0.9, { escala: 0.8 });
R.poner('Barrel_01', [XA + 3.0, 3.9, 0], 0.4);
const banco = new THREE.Group(); gA.add(banco); en(banco);
caja([1.8, 0.5, 0.08], [0, 0, 0.55], maderaC, [0, 0, 0], banco); caja([1.8, 0.06, 0.45], [0, 0.25, 0.85], maderaC, [0, 0, 0], banco);
for (const s of [-1, 1]) caja([0.06, 0.45, 0.55], [s * 0.8, 0, 0.27], hierro, [0, 0, 0], banco);
banco.position.set(XA + 3.4, 2.6, 0); en(gA);
// el cartel de prohibido (aparece) en un poste a la izquierda de la puerta
const gProh = new THREE.Group(); gA.add(gProh); en(gProh);
cil(0.05, 2.9, [0, 0, 1.45], madera, 8, gProh); caja([1.3, 0.05, 0.75], [0, -0.06, 2.95], crema, [0, 0, 0], gProh);
{ const t1 = texto('PROHIBIDO', 0.2, '#8a1c12', { ancho: 1.15, padre: gProh, familia: 'mano' }); t1.position.set(0, -0.1, 3.1);
  const t2 = texto('VIAJAR NIÑOS', 0.15, '#2a1c14', { ancho: 1.15, padre: gProh, familia: 'mano' }); t2.position.set(0, -0.1, 2.83); }
gProh.position.set(XA - 1.0, 4.25, 0); en(gA);
// cámara de fotos del periodista, en trípode
const gFoto = new THREE.Group(); gA.add(gFoto); en(gFoto);
caja([0.4, 0.5, 0.36], [0, 0, 1.75], negro, [0, 0, 0], gFoto); cil(0.1, 0.18, [0, -0.32, 1.75], bronce, 12, gFoto).rotation.x = Math.PI / 2;
for (let i = 0; i < 3; i++) { const a = i * 2.1; caja([0.04, 0.04, 1.65], [0.25 * Math.cos(a), 0.25 * Math.sin(a), 0.8], madera, [0.15 * Math.sin(a), -0.15 * Math.cos(a), 0], gFoto); }
gFoto.position.set(XA + 1.45, 2.6, 0); gFoto.rotation.z = 2.4; en(gA);
const flash = figura(chispaTex, [1.6, 1.5, 1.2], gA);
// el diario del canillita
const diario = new THREE.Group(); gA.add(diario); en(diario);
caja([0.5, 0.02, 0.36], [0, 0, 0], crema, [0, 0, 0], diario);
{ const t = texto('EXTRA', 0.11, '#1a1410', { ancho: 0.44, padre: diario }); t.position.set(0, -0.02, 0.09); caja([0.4, 0.01, 0.03], [0, -0.012, -0.04], negro, [0, 0, 0], diario); caja([0.4, 0.01, 0.03], [0, -0.012, -0.1], negro, [0, 0, 0], diario); }
en(gA);

// el tren: vagones de madera de frente (se mueven en x) y la locomotora a la derecha
const gTren = new THREE.Group(); gA.add(gTren); en(gTren);
const VENT = [-5.3, -3.9, -2.5, -1.1, 2.2, 3.6, 5.0], PU0 = 0.0, PU1 = 1.1;
function vagon(cx) {
  const fz0 = 1.0, fz1 = 2.15, fz2 = 3.0, fz3 = 3.65, Y = YV + 0.06;
  caja([12, 0.12, fz1 - fz0], [cx, Y, (fz0 + fz1) / 2], granate, [0, 0, 0], gTren);       // franja de abajo
  caja([12, 0.12, fz3 - fz2], [cx, Y, (fz2 + fz3) / 2], granate, [0, 0, 0], gTren);       // franja de arriba
  caja([12.05, 0.16, 0.07], [cx, Y - 0.03, fz1], crema, [0, 0, 0], gTren); caja([12.05, 0.16, 0.07], [cx, Y - 0.03, fz2], crema, [0, 0, 0], gTren);
  // parantes entre ventanas (y la puerta del medio)
  const huecos = [...VENT.map(v => [v - 0.4, v + 0.4]), [PU0, PU1]].sort((a, b) => a[0] - b[0]);
  let x = -6; for (const [a, b] of huecos) { if (a > x) caja([a - x, 0.12, fz2 - fz1], [cx + (x + a) / 2, Y, (fz1 + fz2) / 2], granate, [0, 0, 0], gTren); x = b; }
  caja([6 - x, 0.12, fz2 - fz1], [cx + (x + 6) / 2, Y, (fz1 + fz2) / 2], granate, [0, 0, 0], gTren);
  caja([PU1 - PU0, 0.06, fz1 - fz0 - 0.05], [cx + (PU0 + PU1) / 2, Y + 0.25, (fz0 + fz1) / 2], granateO, [0, 0, 0], gTren);  // puerta abierta (hoja adentro)
  caja([12.3, 2.7, 0.22], [cx, YV + 1.3, 3.76], granateO, [0, 0, 0], gTren); caja([12.1, 2.5, 0.12], [cx, YV + 1.3, 3.93], nieveB, [0, 0, 0], gTren);
  caja([12, 0.15, 3], [cx, YV + 2.5, 2.3], interiorV, [0, 0, 0], gTren);                    // pared de atrás (adentro)
  caja([12, 2.4, 0.1], [cx, YV + 1.3, 1.0], maderaC, [0, 0, 0], gTren);                     // piso del vagón
  for (const s of [-1, 1]) caja([0.14, 2.6, 2.7], [cx + s * 6, YV + 1.3, 2.35], granate, [0, 0, 0], gTren);
  caja([11, 2, 0.5], [cx, YV + 1.3, 0.7], negro, [0, 0, 0], gTren);                          // chasis
  for (const wx of [-4.2, -3.0, 3.0, 4.2]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 22), hierro); r.rotation.x = Math.PI / 2; r.position.set(cx + wx, YV - 0.05, 0.5); gTren.add(r);
    caja([0.06, 0.04, 0.8], [cx + wx, YV - 0.05, 0.5], hierro, [0, wx, 0], gTren); }
  caja([1.0, 0.35, 0.1], [cx + 0.55, YV - 0.22, 0.38], madera, [0, 0, 0], gTren); caja([1.0, 0.3, 0.1], [cx + 0.55, YV - 0.05, 0.7], madera, [0, 0, 0], gTren);   // estribos
  const tx = texto('BOSTON & MAINE', 0.2, '#e8d9a8', { ancho: 3.0, padre: gTren }); tx.position.set(cx - 3.2, YV - 0.02, 1.55);
  for (const v of VENT) caja([0.8, 0.05, 0.85], [cx + v, YV + 1.6, 2.6], luzV, [0, 0, 0], gTren);   // luz cálida al fondo de cada ventana
}
for (const cx of [-12.6, 0, 12.6]) vagon(cx);
// locomotora (más a la derecha, casi siempre fuera de cuadro; se ve su vapor)
const LX = 21.5;
const caldera = cil(1.0, 5.5, [LX, YV + 1.3, 2.2], negro, 20, gTren); caldera.rotation.y = Math.PI / 2;
cil(0.3, 1.6, [LX + 1.8, YV + 1.3, 3.8], negro, 12, gTren); caja([3, 2.8, 3.2], [LX - 3.8, YV + 1.3, 2.4], negro, [0, 0, 0], gTren);
en(gA);
const vapor = Array.from({ length: 14 }, (_, i) => ({ m: figura(bolaTex, [0.95, 0.95, 0.98], gA), f: i / 14 }));
const nieveA = nevada(gA, XA, -3, 6);
const luzVag = new THREE.PointLight(0xffd8a0, 10, 0, 2); luzVag.position.set(XA, YV + 1.6, 2.6); gA.add(luzVag);
en(null);

// ============================== FÁBRICA (60) ==============================
const gB = en(new THREE.Group()); mundo.add(gB);
const YF = 9.0, G0 = XB - 1.7, G1 = XB + 1.7, GZ = 3.6;          // cara de la tejeduría y el portón
caja([40, 30, 0.2], [XB, 4, -0.1], adoquin);
R.suelo([XB - 6, -4, XB + 6, YF - 0.3], { hojas: 9, papeles: 0.04, piedras: 1.5, colores: [[0.97, 0.98, 1.0], [0.9, 0.93, 0.98], [0.85, 0.88, 0.95]] });
montones(XB - 7, -3, XB - 2.3, YF - 1, 9); montones(XB + 4, -3, XB + 7, 6.5, 5);
caja([7, 40, 0.06], [XB - 6.5, 4, 0.0], nieveM); caja([3.4, 40, 0.06], [XB + 8.2, 4, 0.0], nieveM);
// la tejeduría: ladrillo, ventanas altas en hilera, portón en el medio
const AFAB = 13;
caja([G0 - (XB - 14), 3, AFAB], [((XB - 14) + G0) / 2, YF + 1.5, AFAB / 2], ladrillo);
caja([(XB + 14) - G1, 3, AFAB], [(G1 + XB + 14) / 2, YF + 1.5, AFAB / 2], ladrillo);
caja([G1 - G0, 3, AFAB - GZ], [XB, YF + 1.5, (AFAB + GZ) / 2], ladrillo);
caja([G1 - G0, 0.2, GZ], [XB, YF + 4, GZ / 2], toon([0.14, 0.10, 0.08], 0.8));           // el patio oscuro detrás del portón
for (const z of [4.6, 7.8, 11]) { caja([28.4, 0.3, 0.22], [XB, YF - 0.1, z - 0.95], piedra); caja([28.2, 0.42, 0.1], [XB, YF - 0.2, z - 0.8], nieveB); }
caja([28.8, 0.8, 0.5], [XB, YF - 0.1, AFAB + 0.2], piedra); caja([28.6, 0.7, 0.14], [XB, YF - 0.1, AFAB + 0.5], nieveB);
const vidriosB = [];
for (const z of [6.2, 9.4]) for (const x of [-6.6, -4.6, -2.6, -0.85, 0.85, 2.6, 4.6, 6.6]) {
  caja([1.25, 0.1, 1.9], [XB + x, YF - 0.02, z], piedra); const v = caja([1.05, 0.06, 1.7], [XB + x, YF - 0.06, z], vidrioF); vidriosB.push([v, x, z]);
  caja([0.05, 0.08, 1.7], [XB + x, YF - 0.09, z], hierro); }
for (const x of [-6.6, -4.6, 4.6, 6.6]) { caja([1.25, 0.1, 1.9], [XB + x, YF - 0.02, 2.4], piedra); caja([1.05, 0.06, 1.7], [XB + x, YF - 0.06, 2.4], vidrioF); }
// portón: marco, hojas abiertas, cartel arriba
for (const x of [G0 - 0.2, G1 + 0.2]) caja([0.5, 0.5, GZ + 0.3], [x, YF - 0.2, (GZ + 0.3) / 2], piedra);
caja([G1 - G0 + 0.9, 0.5, 0.35], [XB, YF - 0.2, GZ + 0.3], piedra);
const hojasP = [-1, 1].map(s => { const h = new THREE.Group(); h.position.set(s < 0 ? G0 : G1, YF - 0.1, 0); gB.add(h); en(h);
  caja([1.7, 0.1, GZ - 0.1], [-s * 0.85, 0, (GZ - 0.1) / 2], madera, [0, 0, 0], h); for (const z of [0.8, 2.4]) caja([1.5, 0.14, 0.16], [-s * 0.85, -0.04, z], maderaC, [0, 0, 0], h);
  en(gB); return h; });
cartel(XB, YF - 0.25, GZ + 1.05, 3.8, 0.62, 'WOOD MILL', verdeO, '#f1e3b5', 0.36);
// la chimenea con humo (se apaga con la huelga y vuelve con el arreglo)
cil(0.9, 22, [XB + 5.5, YF + 8, 11], ladrillo, 16); caja([2.2, 2.2, 0.5], [XB + 5.5, YF + 8, 22.1], piedra);
const humoB = Array.from({ length: 12 }, (_, i) => ({ m: figura(bolaTex, [0.35, 0.34, 0.36], gB), f: i / 12 }));
// el tablero de horas en el pilar izquierdo
const TAB = [G0 - 1.35, YF - 0.1, 1.95];
caja([1.25, 0.06, 0.95], TAB, maderaC);
{ const t0 = texto('SEMANA', 0.15, '#2a1c14', { ancho: 1.05, familia: 'mano' }); t0.position.set(TAB[0], TAB[1] - 0.05, TAB[2] + 0.27); }
const t56 = texto('56 HORAS', 0.17, '#2a1c14', { ancho: 1.05, familia: 'mano' }); t56.position.set(TAB[0], TAB[1] - 0.05, TAB[2] + 0.02);
const raya = caja([1.0, 0.02, 0.035], [TAB[0], TAB[1] - 0.07, TAB[2] + 0.02], toon([0.75, 0.1, 0.08], 0.7));
const t54 = texto('54 HORAS', 0.17, '#8a1c12', { ancho: 1.05, familia: 'mano' }); t54.position.set(TAB[0], TAB[1] - 0.05, TAB[2] - 0.25);
// tacho de fuego del piquete, faroles, barriles
const BAR = [XB - 1.5, 4.8];
R.poner('Barrel_01', [BAR[0], BAR[1], 0], 0.3);
const llamasB = [0, 1, 2].map(i => ({ m: figura(llamaTex, [1, 1, 1], gB), f: i * 2.1 }));
farol(XB - 3.7, 7.8); farol(XB + 2.9, 3.2);
R.poner('wooden_crate_01', [XB - 3.4, YF - 0.6, 0], 0.15); R.poner('Barrel_01', [XB + 2.6, YF - 0.7, 0], 0.5);
// el conventillo a la derecha: frente de tablas, puerta con escalón, ventana con postigos
const YC = 7.3, PCX = XB + 4.0;
caja([5.6, 0.3, 8], [XB + 6.6, YC + 0.15, 4], toon([0.42, 0.45, 0.48], 0.8)); caja([6, 0.8, 0.14], [XB + 6.6, YC - 0.2, 8.1], nieveB);
for (let z = 0.5; z < 8; z += 0.45) caja([5.6, 0.03, 0.04], [XB + 6.6, YC - 0.02, z], toon([0.30, 0.33, 0.36], 0.8));
caja([1.2, 0.1, 2.5], [PCX, YC - 0.03, 1.55], toon([0.30, 0.18, 0.10], 0.72)); caja([1.45, 0.14, 0.14], [PCX, YC - 0.06, 2.85], madera);
caja([1.6, 0.9, 0.15], [PCX, YC - 0.45, 0.08], piedra); caja([1.6, 0.5, 0.15], [PCX, YC - 0.25, 0.23], piedra);
I.ventanaY(PCX + 1.9, YC - 0.04, 2.0, 1.0, 1.2); for (const s of [-1, 1]) caja([0.45, 0.06, 1.3], [PCX + 1.9 + s * 0.78, YC - 0.08, 2.0], toon([0.20, 0.32, 0.28], 0.75));
I.ventanaY(PCX + 1.0, YC - 0.04, 5.2, 1.0, 1.2); I.ventanaY(PCX + 2.9, YC - 0.04, 5.2, 1.0, 1.2);
// el cajón con la olla vacía y la canasta junto a la puerta
const OLLA = [PCX - 1.0, YC - 1.1];
caja([0.7, 0.5, 0.6], [OLLA[0], OLLA[1], 0.3], madera); cil(0.26, 0.32, [OLLA[0], OLLA[1], 0.76], liso([0.35, 0.36, 0.38], 0.5), 16);
cil(0.2, 0.02, [OLLA[0], OLLA[1], 0.93], negro, 16);
// agua de las mangueras y pedazos de hielo
const chorros = [[-0.85, 6.2], [0.85, 6.2]].map(([x, z]) => Array.from({ length: 16 }, (_, i) => ({ m: figura(bolaTex, azulH, gB), x, z, f: i / 16 })));
const hielos = [0, 1, 2].map(() => caja([0.16, 0.14, 0.12], [0, 0, -5], toon([0.85, 0.95, 1.0], 0.85)));
const vidrioRoto = [];
for (const [v, x, z] of vidriosB) if (z === 6.2 && (x === -2.6 || x === 2.6)) vidrioRoto.push(v);
const nieveB2 = nevada(gB, XB, -3, YF - 0.5);
const sobre = new THREE.Group(); gB.add(sobre); en(sobre);
caja([0.34, 0.02, 0.22], [0, 0, 0], crema, [0, 0, 0], sobre); { const ts = texto('SUELDO', 0.06, '#2a1c14', { ancho: 0.3, padre: sobre }); ts.position.set(0, -0.015, 0.03); }
en(gB);
en(null);

// ============================== CASA (120) ==============================
const gD = en(new THREE.Group()); mundo.add(gD);
const FD = 5.5, AND = 8, ALD = 3.9;
caja([AND + 0.6, 9, 0.2], [XD, 1.25, -0.1], tablas);
I.cuarto(XD, AND, FD, ALD, L.pbr ? revoque : revoque, techoM);
caja([AND, 0.03, 1.2], [XD, FD - 0.015, 0.6], toon([0.55, 0.30, 0.22], 0.8)); caja([AND, 0.06, 0.06], [XD, FD - 0.05, 1.22], madera);
I.ventanaY(XD - 1.6, FD - 0.01, 2.3, 1.3, 1.4);
caja([1.6, 0.05, 1.3], [XD - 1.6, FD - 0.03, 2.3], toon([0.92, 0.94, 1.0], 0.9));                  // nieve detrás del vidrio
for (const s of [-1, 1]) caja([0.4, 0.06, 1.7], [XD - 1.6 + s * 0.9, FD - 0.1, 2.35], toon([0.75, 0.22, 0.18], 0.8));   // cortinas
reloj(XD + 0.4, FD, 3.15, 0.26);
R.cuadro([XD + 1.6, FD - 0.03, 2.6], 0.6, 0.45);
// estufa de hierro con caño, a la derecha, y la olla humeante
caja([1.0, 0.8, 1.0], [XD + 2.9, FD - 0.7, 0.5], negro); caja([1.05, 0.85, 0.06], [XD + 2.9, FD - 0.7, 1.02], hierro);
cil(0.09, 2.8, [XD + 3.1, FD - 0.5, 2.4], hierro, 10);
const fuegoE = caja([0.4, 0.04, 0.25], [XD + 2.9, FD - 1.12, 0.45], liso([1, 0.5, 0.1], 0.4, [1, 0.45, 0.1], 2.5));
R.poner('wooden_bookshelf_worn', [XD - 3.2, FD - 0.4, 0], 0); R.poner('Rockingchair_01', [XD - 3.0, 2.0, 0], rad(30));
// la mesa con mantel, platos de sopa y pan
const MDY = 2.6, MDZ = I.mesa(XD, MDY, 2.6, 0.9);
caja([2.6 * 1.25 + 0.1, 0.9 * 1.25 + 0.1, 0.02], [XD, MDY, MDZ + 0.01], crema); caja([2.6 * 1.25 + 0.1, 0.02, 0.35], [XD, MDY - 0.62, MDZ - 0.17], crema);
for (const x of [-1.0, 0, 1.0]) { cil(0.17, 0.06, [XD + x, MDY - 0.15, MDZ + 0.05], plano([0.97, 0.97, 0.95]), 16); cil(0.13, 0.01, [XD + x, MDY - 0.15, MDZ + 0.085], toon([0.85, 0.55, 0.2], 0.8), 16); }
const pan = cil(0.12, 0.5, [XD + 0.5, MDY + 0.2, MDZ + 0.12], toon([0.75, 0.48, 0.2], 0.8), 12); pan.rotation.y = Math.PI / 2;
const OLLA_D = [XD - 0.5, MDY + 0.2, MDZ + 0.18]; cil(0.22, 0.32, OLLA_D, liso([0.35, 0.36, 0.38], 0.5), 16);
const vaporD = Array.from({ length: 6 }, (_, i) => ({ m: figura(bolaTex, [1, 1, 1], gD), f: i / 6 }));
for (const x of [-1.0, 0, 1.0]) I.silla(XD + x, MDY + 0.95, Math.PI);
R.suelo([XD - 3.8, -2.5, XD + 3.8, FD - 0.2], { hojas: 0, papeles: 0.02, piedras: 0 });
I.luces(gD, XD, 1.0, 3.1, 18, FD);
const cucharon = new THREE.Group(); gD.add(cucharon); en(cucharon); caja([0.03, 0.03, 0.4], [0, 0, 0.1], hierro, [0, 0, 0], cucharon); cil(0.07, 0.05, [0, 0, -0.12], hierro, 10, cucharon); en(gD);
en(null);

// ============================== CONGRESO (180) ==============================
const gE = en(new THREE.Group()); mundo.add(gE);
const FE = 5.5, ALE = 4.4;
caja([8.6, 9, 0.2], [XE, 1.25, -0.1], tablas);
I.cuarto(XE, 8, FE, ALE, maderaOsc, techoM);
for (const x of [-2.7, 2.7]) I.ventanaY(XE + x, FE - 0.01, 2.9, 1.1, 1.9);
caja([4.4, 1.0, 1.3], [XE, 4.4, 0.65], madera); caja([4.6, 1.1, 0.08], [XE, 4.4, 1.32], maderaC);   // estrado de los congresistas
caja([4.4, 1.0, 0.5], [XE, 4.95, 0.25], madera);
cartel(XE, FE - 0.04, 3.75, 3.4, 0.42, 'AUDIENCIA', crema, '#2a1c14', 0.24);
cil(0.03, 3.3, [XE + 2.4, 4.9, 1.65], bronce, 8);
for (let i = 0; i < 7; i++) caja([0.9, 0.02, 0.09], [XE + 2.85, 4.9, 3.1 - i * 0.09], i % 2 ? plano([0.95, 0.95, 0.93]) : toon([0.8, 0.12, 0.1], 0.7));
caja([0.38, 0.025, 0.36], [XE + 2.59, 4.89, 2.95], toon([0.12, 0.2, 0.5], 0.8));
// mesita del testigo y baranda del público
const MTZ = I.mesa(XE - 0.9, 1.9, 0.9, 0.6); caja([0.3, 0.22, 0.02], [XE - 0.95, 1.85, MTZ + 0.01], crema); cil(0.04, 0.12, [XE - 0.6, 1.95, MTZ + 0.06], plano([0.9, 0.92, 0.95]), 10);
caja([3.0, 0.08, 0.8], [XE + 1.6, 0.6, 0.4], madera); caja([3.1, 0.12, 0.06], [XE + 1.6, 0.6, 0.82], maderaC);
for (const x of [-1.6, 1.6]) { caja([0.32, 0.25, 0.04], [XE + x, 4.15, 1.38], crema); }
R.poner('wooden_bookshelf_worn', [XE - 3.3, FE - 0.4, 0], 0); R.poner('potted_plant_01', [XE + 3.4, 4.6, 0], 0);
for (const [yy, kk] of [[1.0, 14], [FE - 1.6, 28]]) { const l = new THREE.PointLight(0xffe4bd, kk, 0, 2); l.position.set(XE, yy, 3.4); gE.add(l); }
R.suelo([XE - 3.8, -2.5, XE + 3.8, FE - 0.2], { hojas: 0, papeles: 0.03, piedras: 0 });
en(null);

// ============================== personajes ==============================
const pj = o => personaje({ manos: 'mano_clara', calzado: 'zapato', ...o });
const M1 = pj({ ropa: 'blusa_falda', sombrero: 'panuelo_rojo' });                       // la protagonista
const M2 = pj({ ropa: 'blusa_falda_marron', sombrero: 'pelo_rodete_marron' });
const M3 = pj({ ropa: 'blusa_falda', sombrero: 'panuelo_azul' });
const CH = 0.52;                                                                         // escala de los chicos
const K1 = pj({ ropa: 'chaleco', sombrero: 'gorra_marron', calzado: 'bota', escala: CH });
const K2 = pj({ ropa: 'vestido', sombrero: 'pelo_largo_marron', escala: CH });
const K3 = pj({ ropa: 'chaleco_marron', sombrero: 'boina', calzado: 'bota', escala: CH });
const O1 = pj({ ropa: 'chaleco', sombrero: 'boina', extras: ['bigote'], manos: 'mano', calzado: 'bota' });
const O2 = pj({ ropa: 'chaleco_marron', sombrero: 'gorra_gris', extras: ['barba_bigote_negra'], manos: 'mano', calzado: 'bota' });
const E1 = pj({ ropa: 'blusa_falda_marron', sombrero: 'pelo_rodete_gris' });
const E2 = pj({ ropa: 'chaleco', sombrero: 'gorra_marron', manos: 'mano', calzado: 'bota' });
const E3 = pj({ ropa: 'blusa_falda', sombrero: 'pelo_rodete_marron' });
const CAP = pj({ ropa: 'traje', sombrero: 'bombin', extras: ['bigote'], calzado: 'zapato_marron' });
const P1 = pj({ ropa: 'policia', sombrero: 'kepi', extras: ['bigote'], calzado: 'bota' });
const P2 = pj({ ropa: 'policia', sombrero: 'kepi', calzado: 'bota' });
const REP = pj({ ropa: 'traje_marron', sombrero: 'fedora', extras: ['anteojos'], calzado: 'zapato_marron' });
const NB = pj({ ropa: 'chaleco_marron', sombrero: 'gorra_gris', calzado: 'bota', escala: 0.6 });
const ABU = pj({ ropa: 'vestido_delantal', sombrero: 'pelo_rodete_gris' });
const ABO = pj({ ropa: 'chaleco', sombrero: 'pelo_gris', extras: ['barba_bigote_gris'] });
const CO1 = pj({ ropa: 'traje', sombrero: 'pelo_gris', extras: ['barba_bigote_blanca'] });
const CO2 = pj({ ropa: 'traje', sombrero: 'pelo_negro', extras: ['bigote'] });
const TODOS = [M1, M2, M3, K1, K2, K3, O1, O2, E1, E2, E3, CAP, P1, P2, REP, NB, ABU, ABO, CO1, CO2];
const oculto = { visible: false };
const EMPUJA = [[[-0.27, 1.02], [-0.6, 1.1], [-0.85, 1.25]], [[0.27, 1.02], [0.6, 1.1], [0.85, 1.25]]];
const ABRAZA = [[[-0.27, 1.02], [-0.55, 0.85], [-0.2, 0.75]], [[0.27, 1.02], [0.55, 0.85], [0.2, 0.75]]];
const TIRA = [[[-0.27, 1.02], [-0.44, 0.62], [-0.40, 0.24]], [[0.27, 1.02], [0.55, 1.25], [0.45, 1.75]]];        // brazo derecho arriba (tira el hielo)
const espejo = b => b.map(a => a.map(p => [-p[0], p[1]])).reverse();
/** Camina de a a b (x, y) entre t0 y t1. */
const anda = (t, t0, t1, a, b) => { const u = lin(t, t0, t1), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), fase = Math.hypot(x - a[0], y - a[1]) / 0.62;
  return u > 0 && u < 1 ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };

// ---------- cámara (7 cortes, todos de decorado; adentro de cada uno, viajes suaves) ----------
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const G = { glide: true };
k.shots([
  // ESTACIÓN: la despedida
  S(0, [XA + 1.5, -2.4, 2.3], [XA + 0.15, YV, 2.0], { des: 0.4 }),
  S(1.9, [XA + 0.9, -1.4, 2.2], [XA + 0.3, YV, 1.95], { ...G, des: 0.45 }),
  S(3.8, [XA + 0.2, -0.9, 2.2], [XA + 0.2, YV, 2.1], { ...G, des: 0.45 }),
  S(c[1] - 0.05, [XA - 0.3, -1.3, 2.2], [XA - 0.3, YV, 2.1], { ...G, des: 0.45 }),
  // FÁBRICA: el capataz, el tablero, la salida, las mangueras, el conventillo
  S(c[1], [XB + 0.6, 1.6, 2.15], [XB + 0.2, YF, 2.0], { cut: true, des: 0.45 }),
  S(c[1] + 1.8, [XB + 0.2, 2.3, 2.1], [XB + 0.1, YF, 2.0], { ...G, des: 0.5 }),
  S(c[2] + 0.2, [XB - 2.4, 4.4, 2.05], [XB - 2.5, YF, 1.8], { ...G, des: 0.55 }),
  S(dosT + 0.2, [TAB[0], 6.9, 1.95], [TAB[0], YF, 1.9], { ...G, foco: 2.1, des: 1.5 }),
  S(descontoT + 0.1, [XB - 2.3, 4.5, 2.05], [XB - 2.4, YF, 1.75], { des: 0.55 }),
  S(c[3], [XB + 0.2, 0.5, 2.25], [XB, YF, 2.2], { ...G, des: 0.35 }),
  S(telaresT, [XB - 0.2, -1.6, 2.3], [XB, YF, 2.6], { ...G, des: 0.3 }),
  S(c[4] + 0.1, [XB + 0.4, -1.4, 1.9], [XB, YF, 4.2], { ...G, des: 0.35 }),
  S(hieloT, [XB - 0.3, -0.6, 2.0], [XB, YF, 4.8], { ...G, des: 0.4 }),
  S(c[5] + 0.2, [PCX + 0.1, 1.8, 2.1], [PCX - 0.2, YC, 1.6], { ...G, des: 0.5 }),
  S(hambreT, [PCX - 0.2, 3.2, 1.95], [PCX - 0.2, YC, 1.4], { ...G, des: 0.6 }),
  // ESTACIÓN: suben a sus hijos y el tren arranca
  S(c[6], [XA + 0.4, -1.7, 2.2], [XA + 0.4, YV, 2.3], { cut: true, des: 0.45 }),
  S(trenT, [XA + 0.6, -1.9, 2.3], [XA + 0.5, YV, 2.4], { ...G, des: 0.4 }),
  // CASA: la familia de otra ciudad
  S(c[7], [XD + 0.9, -1.4, 2.2], [XD, MDY + 1, 1.7], { cut: true, des: 0.4 }),
  S(comerT, [XD + 0.2, -0.8, 2.1], [XD + 0.1, MDY + 1, 1.6], { ...G, des: 0.5 }),
  S(abuelaT, [XD + 1.0, -0.3, 2.1], [XD + 1.1, MDY + 1, 1.8], { ...G, des: 0.5 }),
  S(techoT, [XD - 0.3, -1.3, 2.2], [XD - 0.2, MDY + 1, 1.8], { ...G, des: 0.45 }),
  // ESTACIÓN: prohibido, las madres vuelven, la policía, los periodistas
  S(c[9], [XA - 0.6, -0.6, 2.15], [XA - 0.7, 4.2, 2.2], { cut: true, des: 0.6 }),
  S(prohibenT + 0.3, [XA - 0.6, 0.9, 2.25], [XA - 0.55, 4.2, 2.6], { ...G, foco: 3.2, des: 1.0 }),
  S(c[10], [XA + 0.2, -1.8, 2.2], [XA + 0.1, YV, 2.0], { ...G, des: 0.4 }),
  S(estacionT, [XA + 0.1, -1.6, 2.25], [XA + 0.1, YV, 2.0], { ...G, des: 0.4 }),
  S(policiaT, [XA - 0.2, -1.3, 2.2], [XA - 0.1, YV, 2.0], { ...G, des: 0.45 }),
  S(separanT, [XA - 0.3, -0.9, 2.15], [XA - 0.3, YV, 1.9], { ...G, des: 0.5 }),
  S(c[12] - 0.05, [XA + 0.2, -1.0, 2.15], [XA + 0.4, YV, 1.9], { ...G, des: 0.45 }),
  S(periodistasT + 0.4, [XA + 1.3, -0.8, 2.15], [XA + 1.6, 3, 1.9], { ...G, des: 0.5 }),
  S(paisT - 0.2, [XA + 0.5, -1.0, 1.9], [XA + 0.5, 2.4, 1.5], { ...G, des: 0.6 }),
  // CONGRESO
  S(c[13], [XE - 0.6, -1.8, 2.2], [XE - 0.3, 4.2, 1.9], { cut: true, des: 0.4 }),
  S(declararT - 0.3, [XE - 0.5, -0.6, 2.0], [XE - 0.5, 2.5, 1.6], { ...G, des: 0.6 }),
  // FÁBRICA: vuelven, con aumento
  S(c[14], [XB + 0.2, 0.0, 2.2], [XB, YF, 2.3], { cut: true, des: 0.35 }),
  S(capatazT, [XB + 0.55, 0.0, 2.1], [XB + 0.55, YF, 1.9], { ...G, des: 0.5 }),
  S(aumentoT, [XB + 0.5, 1.3, 2.05], [XB + 0.5, YF, 1.8], { ...G, des: 0.5 }),
  // ESTACIÓN: el tren vuelve y los chicos corren a sus madres
  S(c[15], [XA + 0.4, 0.8, 2.15], [XA + 0.3, YV, 1.9], { cut: true, des: 0.45 }),
  S(duroT + 0.3, [XA + 0.2, -0.6, 2.2], [XA + 0.2, YV, 2.0], { ...G, des: 0.4 }),
  S(END - 0.3, [XA - 0.1, -1.9, 2.35], [XA + 0.1, YV, 2.2], { ...G, des: 0.35 }),
]);

// ---------- carteles (grandes: 4) ----------
const grande = (text, from, to, size, html) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px';
  if (html) { o.el.innerHTML = html; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '1000px'; o.el.style.lineHeight = '1.1'; } return o; };
{ const g0 = grande('LAWRENCE, 1912', 2.6, c[1] - 0.1, 76, 'LAWRENCE (EE. UU.)<br>1912'); g0.off = [540, 760]; }
grande('+20.000', veinteT, c[4] - 0.1, 110, '+20.000<br><span style="font-size:58px">EN HUELGA</span>');
grande('24 DE FEBRERO', policiaT, c[12] - 0.2, 74, '24 DE FEBRERO<br>1912').off = [540, 600];
grande('MARZO 1912', sueldosT - 0.3, c[15] - 0.1, 74, 'MARZO 1912<br><span style="font-size:58px">+ SUELDO</span>').off = [540, 600];
tag({ text: 'Capataz', en: () => CAP.punto(0, 1.95), off: [190, -230], from: c[1] + 0.2, to: c[2] - 0.1 });
tag({ text: 'Nueva York', en: () => ABU.punto(0, 1.95), off: [-200, -230], from: c[7] + 0.4, to: c[8] - 0.1 });
tag({ text: 'Policía', en: () => P1.punto(0, 1.95), off: [-120, -240], from: policiaT + 0.3, to: separanT });
tag({ text: 'Periodistas', en: () => REP.punto(0, 1.95), off: [130, -240], from: periodistasT, to: paisT });
tag({ text: 'Una nena de la huelga', en: () => K2.punto(0, 1.95), off: [120, -220], from: c[13] + 0.6, to: c[14] - 0.1 });

// ---------- sonidos ----------
sfx(0.1, 'hiss', 0.35); sfx(1.6, 'step', 0.3); sfx(2.2, 'step', 0.3);
sfx(rieT, 'pop', 0.3); sfx(dosT, 'tap', 0.45); sfx(descontoT, 'clang', 0.3);
for (let t = c[3] + 0.3; t < c[4]; t += 0.45) sfx(t, 'step', 0.25);
sfx(manguerasT - 0.1, 'splash', 0.6); sfx(manguerasT + 0.8, 'splash', 0.45); sfx(hieloT + 0.35, 'clang', 0.55); sfx(hieloT + 0.55, 'clang', 0.45);
sfx(hambreT, 'thud', 0.3); sfx(trenT, 'hiss', 0.55); sfx(trenT + 0.3, 'roll', 0.5);
sfx(comerT, 'tap', 0.35); sfx(prohibenT, 'thud', 0.5); sfx(prohibenT + 0.25, 'thud', 0.4);
sfx(empujonesT, 'thud', 0.55); sfx(empujonesT + 0.45, 'thud', 0.45); sfx(separanT, 'riser_to', 0.35);
sfx(periodistasT + 0.5, 'tap', 0.55); sfx(paisT, 'whoosh', 0.35);
sfx(declararT, 'tap', 0.3); sfx(sueldosT, 'riser', 0.35); for (let t = c[14] + 0.2; t < capatazT; t += 0.45) sfx(t, 'step', 0.25);
sfx(c[15] + 0.1, 'roll', 0.45); sfx(c[15] + 1.0, 'hiss', 0.4);

// ============================== línea de tiempo ==============================
/** Chico en una ventana del vagón (índice de VENT) que saluda. */
const ventanilla = (P, vi, t, f, cara = 'triste', saluda = true) => P.posar(vivo({ x: XA + VENT[vi] + gTren.position.x, y: YV + 1.0, alto: 1.0, cara,
  brazos: saluda ? mezclar(POSES.quieto, POSES.saludo, 0.6 + 0.4 * Math.sin(t * 7 + f)) : 'quieto' }, t, f));

function estacion(t) {
  nieveA(t);
  // dónde está el tren: arranca en la frase 6 y vuelve (desde la izquierda) en el final
  let tx = 0;
  if (t >= c[6] && t < c[9]) tx = 9 * prog(t, trenT + 0.2, c[7]) ** 2;
  if (t >= c[15]) tx = -13 * (1 - prog(t, c[15], c[15] + 1.6));
  gTren.position.x = tx;
  vapor.forEach((v, i) => { const u = ((t * 0.18) + v.f) % 1, fuerte = t >= c[6] && t < c[7] || (t >= c[15] && t < c[15] + 2.2) ? 1.4 : 0.8;
    ver(v.m, true, XA + LX + 1.8 + tx - 6 * u - 1.5 * u * u, YV + 1.6, 4.6 + 2.4 * u, (0.9 + 2.6 * u) * fuerte, (0.9 + 2.6 * u) * fuerte, 0.85 * (1 - u)); });
  gProh.visible = t >= prohibenT - 0.2 && t < policiaT;
  gProh.scale.setScalar(t < prohibenT + 0.3 ? Math.max(0.01, prog(t, prohibenT - 0.2, prohibenT + 0.15)) : 1);
  gFoto.visible = t >= c[12] - 1 && t < c[13];
  const fl = t > periodistasT + 0.5 && t < periodistasT + 0.85; ver(flash, fl, XA + 1.45, 2.55, 2.3, 0.7 * (1 - lin(t, periodistasT + 0.5, periodistasT + 0.85)) + 0.1);
  diario.visible = false;

  if (t < c[1]) {                                                                         // la despedida
    ventanilla(K3, 3, t, 3);
    const sube = lin(t, 1.3, 3.0);                                                        // K1 sube al vagón
    if (t < 1.3) K1.posar(vivo({ x: XA + 0.35, y: 3.75, cara: 'triste', brazos: ABRAZA }, t, 1));
    else if (t < 3.0) { const p = anda(t, 1.3, 3.0, [XA + 0.35, 3.75], [XA + 0.55, YV + 0.4]); K1.posar(vivo({ ...p, alto: 1.0 * prog(t, 2.0, 2.9), cara: 'triste' }, t, 1)); }
    else K1.posar(vivo({ x: XA + 0.55, y: YV + 0.4, alto: 1.0, cara: 'triste', brazos: mezclar(POSES.quieto, POSES.saludo, 0.6 + 0.4 * Math.sin(t * 7)) }, t, 1));
    M1.posar(vivo({ x: XA + 1.2, y: 3.5, cara: 'triste', brazos: t < 1.3 ? ABRAZA : t < hijosT ? mezclar(ACERCA, POSES.saludo, sube) : POSES.saludo }, t, 0));
    M2.posar(vivo({ x: XA - 0.75, y: 3.2, cara: 'triste', brazos: t > 3.4 ? TAPA : ABRAZA }, t, 2));
    K2.posar(vivo({ x: XA - 0.35, y: 3.35, cara: 'triste', brazos: 'quieto' }, t, 4));
    return;
  }
  if (t >= c[6] && t < c[7]) {                                                            // suben a sus hijos y el tren se va
    ventanilla(K1, 4, t, 1); ventanilla(K2, 3, t, 4); ventanilla(K3, 5, t, 3);
    M1.posar(vivo({ x: XA + 0.9, y: 3.4, cara: 'triste', brazos: mezclar(POSES.quieto, POSES.saludo, 0.7 + 0.3 * Math.sin(t * 6)) }, t, 0));
    M2.posar(vivo({ x: XA - 0.6, y: 3.2, cara: 'triste', brazos: t > trenT ? TAPA : POSES.saludo }, t, 2));
    return;
  }
  if (t >= c[9] && t < c[13]) {                                                           // prohibido, policía, periodistas
    P1.posar(vivo(t < c[10] ? { x: XA - 0.05, y: 3.7, cara: 'serio', brazos: t > prohibenT + 0.3 ? SENALA_IZQ : 'jarras' }
      : t < empujonesT ? { x: XA - 0.3, y: 3.55, cara: 'serio', brazos: 'jarras' }
      : t < c[12] ? { x: XA - 0.25 - 0.25 * prog(t, empujonesT, empujonesT + 0.5), y: 3.5, cara: 'enojado', brazos: t < separanT + 0.4 ? EMPUJA : SENALA_IZQ }
      : { x: XA - 1.0, y: 3.8, cara: 'serio', brazos: 'jarras' }, t, 7));
    P2.posar(t < c[10] ? oculto : vivo(t < empujonesT ? { x: XA - 1.45, y: 4.0, cara: 'serio', brazos: 'jarras' }
      : t < c[12] ? { ...anda(t, separanT + 0.1, c[12] + 0.6, [XA - 0.9, 3.9], [XA - 2.3, 3.9]), cara: 'serio', brazos: SENALA_IZQ }
      : { x: XA - 2.3, y: 3.9, cara: 'serio', brazos: 'quieto' }, t, 8));
    if (t >= c[10]) {
      // las madres llegan desde la derecha con los chicos; la policía las empuja y se lleva a los chicos
      const llega = (P, i, desde, hasta, f) => anda(t, c[10] + 0.1 + i * 0.25, c[10] + 2.2 + i * 0.25, desde, hasta);
      const emp = t > empujonesT, sep = t > separanT;
      const atras = emp ? 0.35 * prog(t, empujonesT, empujonesT + 0.4) : 0;
      M1.posar(vivo({ ...llega(M1, 0, [XA + 2.6, 2.4], [XA + 0.45, 3.2]), ...(emp ? { x: XA + 0.45 + atras, y: 3.2 } : {}), cara: emp ? (sep ? 'triste' : 'enojado') : 'serio',
        brazos: sep ? mezclar(ACERCA, espejo(ACERCA), 0.5) : emp ? TAPA : undefined, inclina: emp ? -6 : 0 }, t, 0));
      M2.posar(vivo({ ...llega(M2, 1, [XA + 3.2, 3.2], [XA + 1.3, 3.6]), ...(emp ? { x: XA + 1.3 + atras, y: 3.6 } : {}), cara: emp ? 'triste' : 'serio', brazos: emp ? TAPA : undefined }, t, 2));
      if (t < c[12]) {
        const kx = (i, x0) => sep ? anda(t, separanT + 0.2 + i * 0.15, c[12] + 0.5, [XA + x0, 3.0], [XA - 1.9 + i * 0.4, 3.4]) : llega(null, i + 0.5, [XA + 2.9 + i * 0.3, 2.6], [XA + x0, 3.0]);
        K1.posar(vivo({ ...kx(0, -0.05), cara: emp ? 'triste' : 'normal' }, t, 1));
        K2.posar(vivo({ ...kx(1, 0.85), cara: emp ? 'triste' : 'normal' }, t, 4));
      }
    }
    if (t >= c[12]) {
      REP.posar(vivo({ x: XA + 1.75, y: 2.95, cara: 'serio', brazos: t < periodistasT + 0.9 ? ACERCA : mezclar(POSES.quieto, ACERCA, 0.6) }, t, 9));
      const dz = t > paisT - 0.4; NB.posar(vivo({ ...anda(t, c[12] + 0.6, paisT - 0.4, [XA + 2.4, 1.9], [XA + 0.2, 1.9]), cara: dz ? 'sorpresa' : 'normal', brazos: dz ? TIRA : 'quieto', alto: hop(t, paisT, 0.12, 0.35) }, t, 10));
      if (dz) { const h = manoMundo(NB, TIRA); diario.visible = true; diario.position.set(h.x, h.y - 0.06, h.z + 0.08); diario.rotation.set(0, 0, 0); }
      M1.posar(vivo({ x: XA + 0.7, y: 4.1, cara: 'triste', brazos: 'quieto' }, t, 0));
    }
    return;
  }
  if (t >= c[15]) {                                                                       // el regreso: corren a abrazarse
    const baja = c[15] + 1.5;
    M1.posar(vivo({ x: XA + 0.95, y: 3.3, cara: t > baja + 0.6 ? 'feliz' : 'sorpresa', brazos: t > baja + 0.9 ? ABRAZA : ARRIBA, alto: hop(t, baja + 0.2, 0.14, 0.35) }, t, 0));
    M2.posar(vivo({ x: XA - 0.85, y: 3.1, cara: t > baja + 0.6 ? 'feliz' : 'sorpresa', brazos: t > baja + 1.1 ? ABRAZA : ARRIBA, alto: hop(t, baja + 0.4, 0.14, 0.35) }, t, 2));
    if (t < baja) { ventanilla(K1, 4, t, 1, 'feliz'); ventanilla(K2, 3, t, 4, 'feliz'); }
    else {
      const p1 = anda(t, baja, baja + 0.9, [XA + 0.55, YV + 0.3], [XA + 0.55, 3.45]), p2 = anda(t, baja + 0.2, baja + 1.2, [XA + 0.55, YV + 0.3], [XA - 0.45, 3.2]);
      K1.posar(vivo({ ...p1, alto: 1.0 * (1 - prog(t, baja, baja + 0.5)), cara: 'feliz', brazos: t > baja + 0.9 ? ABRAZA : p1.brazos }, t, 1));
      K2.posar(vivo({ ...p2, alto: 1.0 * (1 - prog(t, baja + 0.2, baja + 0.7)), cara: 'feliz', brazos: t > baja + 1.2 ? ABRAZA : p2.brazos }, t, 4));
    }
    ventanilla(K3, 2, t, 3, 'feliz');
  }
}

function fabrica(t) {
  nieveB2(t); sobre.visible = false;
  const huelga = t >= c[3] && t < c[14];
  humoB.forEach((h, i) => { const u = ((t * 0.1) + h.f) % 1, on = !huelga || t > sueldosT; ver(h.m, on, XB + 5.5 + 3 * u, YF + 8 - 1.5 * u, 22.5 + 6 * u, 2.4 + 4 * u, 2.4 + 4 * u, 0.85 * (1 - u)); });
  const fuego = t < c[14]; llamasB.forEach((l, i) => llamaEn(l.m, t, BAR[0] + (i - 1) * 0.18, BAR[1] - 0.1, 1.15, fuego ? 0.45 + 0.1 * i : 0, l.f));
  t54.visible = t > dosT; raya.visible = t > dosT; t54.scale.setScalar(t < dosT + 0.4 ? Math.max(0.01, prog(t, dosT, dosT + 0.3)) : 1);
  hojasP.forEach((h, i) => { h.rotation.z = (i ? -1 : 1) * 1.35; });
  vidrioRoto.forEach((v, i) => { v.visible = !(t > hieloT + 0.4 + i * 0.2 && t < c[14]); });
  // agua de las mangueras
  chorros.forEach(ch => ch.forEach((g, i) => { const u = ((t * 1.1) + g.f) % 1, on = t > manguerasT - 0.1 && t < c[5];
    ver(g.m, on, XB + g.x + 0.6 * Math.sign(g.x) * u, YF - 0.3 - 3.6 * u, g.z - 0.3 + 1.2 * u - 7 * u * u, 0.35 + 0.25 * u, 0.35 + 0.25 * u, 0.85); }));
  // hielo que vuela hacia las ventanas
  hielos.forEach((h, i) => { const t0 = hieloT + i * 0.2, u = lin(t, t0, t0 + 0.45), on = t > t0 && t < t0 + 0.45 && t < c[5];
    h.visible = on; if (!on) return; const x0 = XB + (i % 2 ? 0.55 : -0.7), x1 = XB + (i % 2 ? 2.6 : -2.6);
    h.position.set(lerp(x0, x1, u), lerp(5.0, YF - 0.2, u), lerp(2.1, 6.2, u) + 1.2 * Math.sin(u * Math.PI)); h.rotation.set(t * 9, t * 7, 0); });

  if (t < c[3]) {                                                                         // el capataz, el sobre
    const rie = t > rieT - 0.1 && t < c[2] + 0.4;
    CAP.posar(vivo({ x: XB + 0.35, y: YF - 1.0, cara: rie ? 'feliz' : 'canchero', brazos: rie ? 'jarras' : POSES.senala, alto: rie ? 0.05 * Math.abs(Math.sin(t * 13)) : 0, ladeo: rie ? 6 * Math.sin(t * 13) : 0 }, rie ? t * 0.3 : t, 11));
    const br = t > c[2] ? mezclar(POSES.quieto, ACERCA, 0.85) : 'quieto';
    M1.posar(vivo(t < c[2] ? { x: XB - 0.9, y: YF - 2.2, cara: 'serio', brazos: br } : { ...anda(t, c[2], c[2] + 0.6, [XB - 0.9, YF - 2.2], [XB - 2.0, YF - 1.0]), cara: t > descontoT ? 'enojado' : 'serio', brazos: br }, t, 0));
    if (t > c[2]) { const h = manoMundo(M1, br); sobre.visible = true; sobre.position.set(h.x, h.y - 0.06, h.z + 0.1); sobre.rotation.set(0, 0.15, 0); }
    O1.posar(vivo({ x: XB - 0.45, y: YF - 3.4, cara: 'serio', brazos: 'jarras' }, t, 6));
    E1.posar(vivo({ x: XB + 0.95, y: YF - 2.4, cara: t > vuelvenT ? 'enojado' : 'serio', brazos: 'quieto' }, t, 8));
    return;
  }
  if (t < c[5]) {                                                                         // salen 20.000; mangueras y hielo
    const sal = [[O1, -0.9, 4.6, 0.0], [E1, 0.6, 4.2, 0.3], [M1, -0.2, 3.4, 0.55], [O2, 1.2, 5.6, 0.75], [E2, -1.3, 5.9, 0.95], [E3, 0.2, 6.3, 1.2], [M2, -0.5, 7.0, 1.5], [M3, 0.9, 7.4, 1.8]];
    sal.forEach(([P, x, y, d], i) => {
      const t0 = c[3] + d, pose = anda(t, t0, t0 + 2.0, [XB + x * 0.3, YF + 1.2], [XB + x * 0.8, y]);
      const moja = t > manguerasT && t < c[5], tira = t > hieloT - 0.3 && (P === O1 || P === O2 || P === E2);
      P.posar(vivo({ ...pose, cara: moja ? (tira ? 'enojado' : 'sorpresa') : i % 3 ? 'serio' : 'canchero', brazos: tira ? (t < hieloT + 0.2 ? TIRA : POSES.senala) : moja ? TAPA : pose.brazos || (i % 2 ? 'jarras' : 'quieto') }, t, i));
    });
    CAP.posar(vivo({ x: XB + 2.4, y: YF - 0.8, cara: t > c[4] ? 'canchero' : 'serio', brazos: 'jarras' }, t, 11));
    return;
  }
  if (t < c[6]) {                                                                         // el conventillo: la olla vacía
    M1.posar(vivo({ x: PCX - 0.45, y: YC - 0.7, cara: 'triste', brazos: t > comidaT ? mezclar(POSES.quieto, ACERCA, 0.7) : 'quieto', inclina: 4 }, t, 0));
    K1.posar(vivo({ x: PCX + 0.2, y: YC - 0.8, cara: 'triste', brazos: t > hambreT ? ENCOGE : 'quieto' }, t, 1));
    K2.posar(vivo({ x: PCX + 0.85, y: YC - 1.1, cara: 'triste', brazos: 'quieto' }, t, 4));
    O1.posar(vivo({ x: XB - 0.9, y: 5.0, cara: 'serio', brazos: 'jarras' }, t, 6));
    return;
  }
  if (t >= c[14]) {                                                                       // vuelven, con aumento
    const ent = [[M1, 0.5, 4.2, 0.0], [O1, -0.45, 4.6, 0.25], [E1, 1.1, 5.0, 0.5], [O2, -0.85, 5.7, 0.8], [E3, 0.1, 6.1, 1.1]];
    ent.forEach(([P, x, y, d], i) => {
      const t0 = c[14] + 0.5 + d, pose = t < capatazT + 0.4 ? { x: XB + x, y } : anda(t, capatazT + 0.4 + d * 0.6, capatazT + 2.4 + d * 0.6, [XB + x, y], [XB + x * 0.4, YF + 1.2]);
      const br = P === M1 && t > aumentoT - 0.2 ? ARRIBA : pose.brazos || 'quieto';
      P.posar(vivo({ ...pose, cara: 'feliz', brazos: br, alto: (pose.alto || 0) + (P === M1 ? hop(t, aumentoT, 0.15, 0.35) : 0) }, t, i));
      if (P === M1 && t > aumentoT - 0.2) { const h = manoMundo(M1, br); sobre.visible = true; sobre.position.set(h.x, h.y - 0.06, h.z + 0.12); sobre.rotation.set(0, -0.2, 0); }
    });
    CAP.posar(vivo({ x: XB + 1.9, y: YF - 1.0, cara: t > capatazT ? 'triste' : 'serio', brazos: t > aumentoT ? ENCOGE : 'jarras' }, t, 11));
  }
}

function casa(t) {
  fuegoE.material.emissiveIntensity = 2.2 + 0.4 * Math.sin(t * 9);
  vaporD.forEach((v, i) => { const u = ((t * 0.3) + v.f) % 1; ver(v.m, true, OLLA_D[0] + 0.1 * Math.sin(u * 6 + i), OLLA_D[1], OLLA_D[2] + 0.25 + 0.9 * u, 0.25 + 0.4 * u, 0.25 + 0.4 * u, 0.6 * (1 - u)); });
  // los chicos comen detrás de la mesa
  [[K1, -1.0], [K2, 0], [K3, 1.0]].forEach(([P, x], i) => P.posar(vivo({ x: XD + x, y: MDY + 0.6, cara: t > comerT ? 'feliz' : 'sonrisa',
    brazos: mezclar(POSES.quieto, ACERCA, 0.6 + 0.3 * Math.sin(t * 6 + i * 2)) }, t, i + 1)));
  const sirve = t < abuelaT;
  const brA = sirve ? mezclar(ACERCA, POSES.quieto, 0.2 + 0.2 * Math.sin(t * 4)) : POSES.saludo;
  ABU.posar(vivo({ x: XD + 1.55, y: MDY + 0.3, cara: 'sonrisa', brazos: brA }, t, 12));
  const h = manoMundo(ABU, brA); cucharon.visible = sirve; cucharon.position.set(h.x, h.y - 0.05, h.z);
  ABO.posar(vivo({ x: XD - 1.6, y: MDY + 0.4, cara: t > techoT ? 'feliz' : 'sonrisa', brazos: t > techoT ? 'abierto' : 'jarras' }, t, 13));
}

function congreso(t) {
  CO1.posar(vivo({ x: XE - 1.4, y: 4.85, alto: 0.55, cara: 'serio', brazos: 'quieto' }, t, 14));
  CO2.posar(vivo({ x: XE + 1.2, y: 4.85, alto: 0.55, cara: t > declararT ? 'triste' : 'serio', brazos: t > declararT ? TAPA : 'quieto' }, t, 15));
  K2.posar(vivo({ x: XE - 0.2, y: 1.7, cara: 'serio', brazos: habla(t, 1) }, t, 4));
  REP.posar(vivo({ x: XE + 1.6, y: 3.1, cara: 'sorpresa', brazos: mezclar(POSES.quieto, ACERCA, 0.6) }, t, 9));
}

k.run(t => {
  const x = L.camera.position.x, on = X => Math.abs(x - X) < 30;
  TODOS.forEach(p => p.posar(oculto)); cucharon.visible = false; diario.visible = false;
  gA.visible = on(XA); gB.visible = on(XB); gD.visible = on(XD); gE.visible = on(XE);
  if (on(XA)) estacion(t);
  if (on(XB)) fabrica(t);
  if (on(XD)) casa(t);
  if (on(XE)) congreso(t);
});
