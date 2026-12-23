// "Firmar un papel salvaba su TRABAJO… y no firmarlo les ganó todo" (historia, @lavozdelaburo, lote lvdl-1b, rehecho de 'fosforeras').
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba. Época 1888:
// faroles a gas, ladrillo, madera, nada moderno (sin lámparas eléctricas, autos ni plástico).
// Decorados, lado a lado en x:
//   FÁBRICA (0): el taller de fósforos. Adelante, la bandeja de pasta de fósforo blanco con su vapor (la obrera protagonista
//                detrás), el capataz a la izquierda y el pupitre con el papel a la derecha. Atrás, la mesa larga con las
//                obreras sentadas, el pizarrón de MULTAS, el cartel BRYANT & MAY y la puerta de salida.
//   CALLE (60): la fachada de la fábrica con el portón y la chimenea; la escritora, la salida de las 1.400, el dueño, el aviso.
//   COMEDOR (120): el cuarto aparte para comer, la bandera del sindicato y el papel sin firmar.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin } from '/lib/kit.js';
import { efectos, relleno, popIn, hop, vivo, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';

const k = await montar('fosforeras2');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, texto, personaje, en } = L;
const azar = rng(47), entre = (a, b) => a + (b - a) * azar(), de = l => l[Math.floor(azar() * l.length)];
const XF = 0, XC = 60, XM = 120;

// ---------- tiempos ----------
const firmarloT = at('firmarlo');
const mandT = at('mandibula', c[1]);
const rieT = at('rie', c[2]), sacaT = at('sacatela', c[2]);
const tardeT = at('tarde', c[3]), suciosT = at('sucios', c[3]);
const escuchaT = at('escucha', c[4]), periodicoT = at('periodico', c[4]);
const papelT = at('papel', c[5]), firmenT = at('firmen', c[5]), mentiraT = at('mentira', c[5]);
const despideT = at('despide', c[7]), excusaT = at('excusa', c[7]);
const diaT = at('dia', c[8]), milT = at('cuatrocientas', c[8]);
const ofreceT = at('ofrece', c[9]), peroT = at('pero', c[9]), multas9T = at('multas', c[9]);
const quietaT = at('quieta', c[10]);
const rie2T = at('rie', c[11]), fosforoT = at('fosforo', c[11]);
const cedeT = at('cede', c[12]), multas12T = at('multas', c[12]);
const cuartoT = at('cuarto', c[13]), venenoT = at('veneno', c[13]);
const sindT = at('sindicato', c[14]), paisT = at('pais', c[14]);
const nuncaT = at('nunca', c[15]), firmaronT = at('firmaron', c[15]);

// ---------- materiales ----------
const [tablas, ladrillo, adoquin, vereda, revoque, revoqueC] = await Promise.all([
  L.pbr('brown_planks_05', 0.5), L.pbr('brick_wall_001', 0.35, [1.45, 1.25, 1.1]), L.pbr('cobblestone_01', 0.8),
  L.pbr('asphalt_02', 0.3, [1.05, 1.0, 0.95]), L.pbr('beige_wall_001', 0.35, [1.55, 1.42, 1.15]), L.pbr('beige_wall_001', 0.3, [1.7, 1.6, 1.4])]);
const madera = toon([0.45, 0.27, 0.13], 0.7), maderaC = toon([0.66, 0.46, 0.26], 0.75), negro = toon([0.06, 0.06, 0.07], 0.7);
const hierro = liso([0.07, 0.07, 0.08], 0.45), bronce = toon([0.95, 0.72, 0.22], 0.75), crema = toon([0.96, 0.92, 0.80], 0.85);
const rojo = toon([0.78, 0.12, 0.10], 0.7), amarillo = toon([0.98, 0.78, 0.18], 0.75), verdeP = toon([0.12, 0.22, 0.16], 0.8);
const pasta = toon([0.86, 0.84, 0.74], 0.8), techoM = plano([0.86, 0.84, 0.78], false), oscuro = toon([0.10, 0.09, 0.09], 0.8);
const vidrioF = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25), gasLuz = liso([1, 0.88, 0.6], 0.3, [1.0, 0.82, 0.5], 1.6);
await L.cargarPiezas();
const R = await relleno(L, ['taller', 'casa'], 17);
const I = kitInterior(L, R);
const { bolaTex, figura, ver, manoMundo } = efectos(L);

// ---------- piezas propias ----------
function costadosTecho(X, an, F, alto, mat, y0 = -3) {
  caja([an, 0.3, alto], [X, F + 0.15, alto / 2], mat);
  for (const s of [-1, 1]) caja([0.3, F - y0, alto], [X + s * (an / 2 + 0.15), (F + y0) / 2, alto / 2], mat);
  caja([an + 0.6, F - y0, 0.2], [X, (F + y0) / 2, alto + 0.1], techoM);
  caja([an, 0.05, 0.14], [X, F - 0.02, 0.07], madera);
  for (let y = y0 + 0.6; y < F; y += 1.4) caja([an, 0.22, 0.28], [X, y, alto - 0.14], madera);
}
function cartel(x, y, z, w, h, txt, fondo, color, alto = 0.2, familia) {
  caja([w, 0.04, h], [x, y, z], fondo); const t = texto(txt, alto, color, { ancho: w - 0.12, familia }); t.position.set(x, y - 0.03, z); return t;
}
function reloj(x, y, z, r = 0.24) {
  const cara = new THREE.Mesh(new THREE.CircleGeometry(r, 32), plano([0.97, 0.94, 0.84])); cara.rotation.x = Math.PI / 2; cara.position.set(x, y - 0.06, z); L.mundo.add(cara);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 32), madera); aro.rotation.x = Math.PI / 2; aro.position.set(x, y - 0.06, z); L.mundo.add(aro);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; caja([0.03, 0.01, 0.06], [x + Math.sin(a) * r * 0.8, y - 0.075, z + Math.cos(a) * r * 0.8], negro, [0, -a, 0]); }
  caja([0.03, 0.01, r * 0.5], [x + 0.06, y - 0.09, z + 0.08], negro, [0, -0.8, 0]); caja([0.02, 0.01, r * 0.75], [x, y - 0.09, z + r * 0.35], negro);
}
/** Farol a gas colgado del techo (bronce y vidrio encendido). */
function farolTecho(x, y, z) { cil(0.015, 0.5, [x, y, z + 0.25], hierro, 6); caja([0.26, 0.26, 0.32], [x, y, z - 0.1], gasLuz); caja([0.32, 0.32, 0.05], [x, y, z + 0.07], bronce); }
/** Farol a gas de vereda. */
function farol(x, y) { cil(0.06, 3.6, [x, y, 1.8], hierro, 10); caja([0.34, 0.34, 0.5], [x, y, 3.85], gasLuz); caja([0.42, 0.42, 0.06], [x, y, 4.12], hierro); cil(0.12, 0.12, [x, y, 4.2], hierro, 10); }
/** Bastidor de fósforos: marco de madera con hileras de palitos de cabeza roja. */
function bastidor(x, y, z, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = rot; L.mundo.add(g);
  caja([0.56, 0.34, 0.1], [0, 0, 0.05], maderaC, [0, 0, 0], g);
  for (let i = 0; i < 6; i++) caja([0.5, 0.025, 0.025], [0, -0.13 + i * 0.052, 0.115], rojo, [0, 0, 0], g);
  return g;
}
/** Cajitas de fósforos apiladas (amarillas con franja). */
function cajitas(x, y, z, n = 4) { for (let i = 0; i < n; i++) { const zz = z + 0.025 + i * 0.05; caja([0.16, 0.1, 0.045], [x + entre(-0.02, 0.02), y, zz], amarillo, [0, 0, entre(-0.15, 0.15)]); caja([0.165, 0.02, 0.02], [x, y - 0.045, zz], rojo); } }
/** El papel para firmar: hoja crema con el texto y la línea de la firma (vacía). Devuelve el grupo (mira a -y). */
function papel(padre) {
  const g = new THREE.Group(); padre.add(g);
  caja([0.56, 0.02, 0.76], [0, 0, 0], crema, [0, 0, 0], g);
  const pon = (txt, alto, z, color = '#2a1c14') => { const t = texto(txt, alto, color, { ancho: 0.46, padre: g, familia: 'mano' }); t.position.set(0, -0.015, z); };
  pon('DECLARACIÓN', 0.075, 0.26); pon('Lo publicado', 0.06, 0.12); pon('es mentira.', 0.06, 0.03);
  pon('Firma:', 0.055, -0.15); caja([0.34, 0.005, 0.008], [0.04, -0.013, -0.24], negro, [0, 0, 0], g);
  return g;
}
const vapor = (padre, n) => Array.from({ length: n }, (_, i) => ({ m: figura(bolaTex, [0.82, 0.95, 0.78], padre), f: i / n, a: i * 2.1 }));

// ============================== FÁBRICA (0) ==============================
const gF = en(new THREE.Group()); mundo.add(gF);
const F = 5.5, AN = 8, ALTO = 4.0;
caja([AN + 0.6, 9, 0.2], [XF, 1.25, -0.1], tablas);
costadosTecho(XF, AN, F, ALTO, ladrillo);
caja([AN, 0.03, 1.0], [XF, F - 0.015, 0.5], toon([0.40, 0.27, 0.16], 0.8)); caja([AN, 0.06, 0.06], [XF, F - 0.05, 1.02], madera);
I.ventanaY(XF + 0.9, F - 0.01, 2.35, 1.3, 1.25);
I.ventanaY(XF - 3.2, F - 0.01, 2.35, 1.0, 1.25);
cartel(XF + 0.9, F - 0.05, 3.55, 2.3, 0.42, 'BRYANT & MAY', toon([0.12, 0.20, 0.15], 0.8), '#f1e3b5', 0.22);
reloj(XF - 0.35, F, 3.45);
// pizarrón de multas
caja([1.62, 0.05, 1.22], [XF - 1.75, F - 0.04, 2.95], madera); caja([1.5, 0.06, 1.1], [XF - 1.75, F - 0.06, 2.95], verdeP);
for (const [txt, z, a] of [['MULTAS', 3.3, 0.17], ['Hablar', 3.03, 0.12], ['Llegar tarde', 2.8, 0.12], ['Pies sucios', 2.57, 0.12]]) {
  const t = texto(txt, a, '#f4efe0', { ancho: 1.3, familia: 'mano' }); t.position.set(XF - 1.75, F - 0.1, z); }
I.puertaY(XF + 2.75, F, [0.40, 0.26, 0.15], 'SALIDA');
// estantes con cajas de fósforos terminadas y barriles
caja([1.0, 0.4, 0.05], [XF - 3.3, F - 0.25, 1.5], madera); caja([1.0, 0.4, 0.05], [XF - 3.3, F - 0.25, 2.0], madera);
for (const z of [1.53, 2.03]) for (const x of [-3.65, -3.4, -3.15, -2.95]) cajitas(XF + x, F - 0.25, z, 3);
R.poner('wooden_crate_02', [XF + 3.4, 4.7, 0], 0.4); R.poner('wooden_crate_01', [XF - 3.4, 4.6, 0], 0.3);
// la mesa larga con las obreras sentadas (bastidores y cajitas)
const MESA_Y = 2.9, MZ = I.mesa(XF, MESA_Y, 5.2, 0.8);
caja([5.2 * 1.25 - 0.1, 0.04, 0.7], [XF, MESA_Y - 0.48, 0.55], madera);
const ASIENTOS = [-1.85, -0.6, 0.65, 1.9];
for (const x of ASIENTOS) { bastidor(XF + x - 0.25, MESA_Y - 0.1, MZ, entre(-0.2, 0.2)); cajitas(XF + x + 0.32, MESA_Y - 0.15, MZ, 3); }
for (const x of [-2.9, 2.95]) { bastidor(XF + x, MESA_Y, MZ); bastidor(XF + x, MESA_Y, MZ + 0.11); }
caja([6.4, 0.4, 0.5], [XF, 3.95, 0.25], madera);
// adelante: la bandeja de pasta de fósforo blanco sobre su banco
const TR = new THREE.Vector3(XF + 0.1, 0.95, 0);
const TZ = I.mesa(TR.x, TR.y, 1.0, 0.55, 0.62);
caja([1.05, 0.55, 0.05], [TR.x, TR.y, TZ + 0.025], hierro); caja([0.95, 0.47, 0.03], [TR.x, TR.y, TZ + 0.055], pasta);
for (const s of [-1, 1]) caja([1.05, 0.04, 0.09], [TR.x, TR.y + s * 0.27, TZ + 0.07], hierro);
bastidor(TR.x - 0.75, TR.y + 0.05, 0.0, 0.3);
const vaporF = vapor(gF, 12);
// a la derecha: el pupitre con el papel, el tintero y la pluma
const PU = new THREE.Vector3(XF + 1.5, 0.9, 0);
const PZ = I.mesa(PU.x, PU.y, 0.7, 0.5, 0.86);
cil(0.05, 0.07, [PU.x + 0.25, PU.y - 0.05, PZ + 0.035], negro, 12); caja([0.008, 0.008, 0.22], [PU.x + 0.27, PU.y - 0.05, PZ + 0.12], crema, [0, 0.3, 0]);
const papelF = papel(gF); papelF.scale.setScalar(0.75);
// faroles a gas y piso
for (const x of [-0.4, 2.0]) farolTecho(XF + x, 3.9, 3.35);
R.suelo([XF - 3.8, -2.5, XF + 3.8, F - 0.2], { hojas: 0, papeles: 0.05, piedras: 0 });
for (let i = 0; i < 18; i++) caja([0.05, 0.006, 0.006], [XF + entre(-2.5, 2.5), entre(-0.8, 2.2), 0.005], maderaC, [0, 0, entre(0, 6)]);   // palitos tirados
I.luces(gF, XF, 1.0, 3.2, 20, F);
en(null);

// ============================== CALLE (60) ==============================
const gC = en(new THREE.Group()); mundo.add(gC);
const YF = 10;
caja([30, 30, 0.2], [XC, 4, -0.1], adoquin); caja([30, 2.2, 0.25], [XC, YF - 1.1, 0.02], vereda);
// fachada de ladrillo de la fábrica, con el portón
const GW = 3.2, GH = 3.6;
caja([(18 - GW) / 2, 1, 10], [XC - (GW + (18 - GW) / 2) / 2 - 0, YF + 0.5, 5], ladrillo);
caja([(18 - GW) / 2, 1, 10], [XC + (GW + (18 - GW) / 2) / 2, YF + 0.5, 5], ladrillo);
caja([GW, 1, 10 - GH], [XC, YF + 0.5, GH + (10 - GH) / 2], ladrillo);
caja([GW, 0.2, GH], [XC, YF + 3, GH / 2], oscuro); caja([GW + 0.4, 0.3, 0.3], [XC, YF - 0.1, GH + 0.15], revoqueC);
for (const s of [-1, 1]) caja([0.3, 0.3, GH], [XC + s * (GW / 2 + 0.15), YF - 0.1, GH / 2], revoqueC);
cartel(XC, YF - 0.05, GH + 0.85, 4.2, 0.7, 'BRYANT & MAY', toon([0.12, 0.20, 0.15], 0.8), '#f1e3b5', 0.4);
for (const z of [2.2, 5.6, 8.4]) for (const x of [-7, -4.5, 4.5, 7]) { caja([1.3, 0.12, 1.7], [XC + x, YF - 0.02, z], revoqueC); caja([1.1, 0.06, 1.5], [XC + x, YF - 0.06, z], vidrioF); caja([1.4, 0.25, 0.08], [XC + x, YF - 0.12, z - 0.9], revoqueC); }
for (const z of [5.6, 8.4]) for (const x of [-2, 0, 2]) { caja([1.1, 0.12, 1.5], [XC + x, YF - 0.02, z], revoqueC); caja([0.9, 0.06, 1.3], [XC + x, YF - 0.06, z], vidrioF); }
caja([18.4, 0.4, 0.3], [XC, YF - 0.1, 4.2], revoqueC); caja([18.6, 0.6, 0.5], [XC, YF - 0.1, 10.1], revoqueC);
// las dos hojas del portón (se cierran cuando para toda la fábrica)
const hojas = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(XC + s * GW / 2, YF - 0.05, 0); gC.add(g); en(g);
  caja([GW / 2, 0.08, GH - 0.05], [-s * GW / 4, 0, (GH - 0.05) / 2], toon([0.30, 0.18, 0.10], 0.72), [0, 0, 0], g);
  for (const z of [0.8, 1.9, 2.9]) caja([GW / 2 - 0.1, 0.1, 0.1], [-s * GW / 4, -0.03, z], madera, [0, 0, 0], g);
  en(gC); return g; });
// chimenea con humo
caja([1.4, 1.4, 22], [XC + 4.2, YF + 4, 11], ladrillo); caja([1.7, 1.7, 0.4], [XC + 4.2, YF + 4, 22], revoqueC);
const humoC = Array.from({ length: 12 }, (_, i) => ({ m: figura(bolaTex, [0.32, 0.30, 0.30], gC), f: i / 12 }));
// el aviso que se clava al final
const aviso = new THREE.Group(); aviso.position.set(XC + 0.95, YF - 0.25, 2.6); gC.add(aviso); en(aviso);
caja([1.0, 0.04, 0.8], [0, 0, 0], crema, [0, 0, 0], aviso);
for (const [txt, z, a] of [['AVISO', 0.27, 0.13], ['Se suprimen', 0.08, 0.1], ['las multas', -0.08, 0.1]]) { const t = texto(txt, a, '#2a1c14', { ancho: 0.85, padre: aviso, familia: 'mano' }); t.position.set(0, -0.03, z); }
en(gC);
// edificios de enfrente a los costados, faroles y piso
for (const s of [-1, 1]) { caja([6, 20, 12], [XC + s * 12, 2, 6], s < 0 ? revoque : ladrillo); }
for (const y of [1.5, 7.5]) { farol(XC - 3.1, y); farol(XC + 3.1, y); }
R.poner('wooden_bucket_01', [XC - 2.6, YF - 1.3, 0.25], 0.3); R.poner('wooden_crate_01', [XC + 2.4, YF - 1.4, 0.25], 0.5); R.poner('wooden_crate_02', [XC + 2.4, YF - 1.4, 0.87], 1.1, { escala: 0.8 });
R.poner('hand_truck', [XC - 2.0, YF - 1.2, 0.25], 0.6);
R.suelo([XC - 5, -5, XC + 5, YF - 2.2], { hojas: 0.5, papeles: 0.1, piedras: 0.4 });
// el periódico de la escritora
const diario = new THREE.Group(); gC.add(diario); en(diario);
caja([0.48, 0.02, 0.62], [0, 0, 0], crema, [0, 0, 0], diario);
{ const t = texto('THE LINK', 0.09, '#1e1428', { ancho: 0.42, padre: diario }); t.position.set(0, -0.015, 0.23); }
for (let i = 0; i < 6; i++) caja([0.4, 0.004, 0.02], [0, -0.012, 0.1 - i * 0.06], toon([0.4, 0.38, 0.36], 0.8), [0, 0, 0], diario);
en(null);

// ============================== COMEDOR (120) ==============================
const gM = en(new THREE.Group()); mundo.add(gM);
caja([AN + 0.6, 9, 0.2], [XM, 1.25, -0.1], tablas);
costadosTecho(XM, AN, F, ALTO, revoque);
caja([AN, 0.03, 1.1], [XM, F - 0.015, 0.55], toon([0.30, 0.38, 0.30], 0.8)); caja([AN, 0.06, 0.06], [XM, F - 0.05, 1.12], madera);
I.ventanaY(XM + 2.3, F - 0.01, 2.3, 1.3, 1.3);
I.puertaY(XM - 2.6, F, [0.30, 0.38, 0.45], 'COMEDOR');
// la bandera del sindicato (se desenrolla desde arriba)
const banda = new THREE.Group(); banda.position.set(XM - 0.1, F - 0.1, 3.55); gM.add(banda); en(banda);
cil(0.04, 3.3, [0, -0.02, 0.03], madera, 8).rotation.y = Math.PI / 2;
const telaB = new THREE.Group(); banda.add(telaB); en(telaB);
caja([3.1, 0.03, 1.0], [0, 0, -0.5], toon([0.55, 0.10, 0.12], 0.75), [0, 0, 0], telaB);
for (const [txt, z, a] of [['UNIÓN DE MUJERES', -0.3, 0.19], ['FOSFORERAS · 1888', -0.68, 0.17]]) { const t = texto(txt, a, '#f4ecd8', { ancho: 2.8, padre: telaB }); t.position.set(0, -0.025, z); }
en(gM);
// mesa con platos, pan y tazas, y el banco detrás
const MZM = I.mesa(XM, 2.7, 5.0, 0.8);
caja([5.0 * 1.25 - 0.1, 0.04, 0.7], [XM, 2.7 - 0.48, 0.55], madera);
caja([6.2, 0.4, 0.5], [XM, 3.75, 0.25], madera);
for (const x of [-2.4, -1.2, 0.0, 1.2, 2.4]) { cil(0.17, 0.04, [XM + x, 2.75, MZM + 0.02], crema, 18); cil(0.07, 0.1, [XM + x + 0.28, 2.85, MZM + 0.05], toon([0.35, 0.45, 0.65], 0.8), 12); }
for (const x of [-1.8, 0.6, 1.9]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), toon([0.80, 0.55, 0.25], 0.75)); p.scale.set(1.5, 0.9, 0.7); p.position.set(XM + x, 2.6, MZM + 0.08); gM.add(p); }
cil(0.12, 0.22, [XM - 0.6, 2.6, MZM + 0.11], toon([0.85, 0.85, 0.82], 0.8), 14);
R.poner('wooden_bucket_01', [XM + 3.3, 4.6, 0], 0.4); R.poner('Rockingchair_01', [XM - 3.4, 4.4, 0], 0.3);
R.cuadro([XM + 0.9 + 1.4, F - 0.03, 3.45], 0.5, 0.35);
caja([1.6, 0.35, 0.06], [XM - 3.2, F - 0.2, 1.55], madera); for (const x of [-3.6, -3.25, -2.9]) cil(0.08, 0.2, [XM + x, F - 0.2, 1.68], crema, 12);
for (const x of [-1.9, 1.9]) farolTecho(XM + x, 2.2, 3.35);
R.suelo([XM - 3.8, -2.5, XM + 3.8, F - 0.2], { hojas: 0, papeles: 0.03, piedras: 0 });
// el papel sin firmar, apoyado en la punta de la mesa
const papelM = papel(gM); papelM.scale.setScalar(0.7); papelM.position.set(XM + 1.25, 2.25, MZM + 0.27); papelM.rotation.x = -0.25;
I.luces(gM, XM, 1.0, 3.2, 20, F);
en(null);

// ============================== personajes ==============================
const pj = o => personaje({ manos: 'mano_clara', calzado: 'zapato', ...o });
const W1 = pj({ ropa: 'blusa_falda', sombrero: 'panuelo_rojo' });             // la protagonista
const W2 = pj({ ropa: 'blusa_falda_marron', sombrero: 'pelo_rodete_marron' }); // la despedida
const W3 = pj({ ropa: 'blusa_falda', sombrero: 'panuelo_azul' });
const W4 = pj({ ropa: 'blusa_falda_marron', sombrero: 'pelo_rodete_gris' });
const W5 = pj({ ropa: 'blusa_falda', sombrero: 'pelo_largo_negro' });
const W6 = pj({ ropa: 'blusa_falda_marron', sombrero: 'panuelo_azul' });
const W7 = pj({ ropa: 'blusa_falda', sombrero: 'pelo_rodete_marron' });
const W8 = pj({ ropa: 'blusa_falda_marron', sombrero: 'pelo_largo_rojo' });
const W9 = pj({ ropa: 'blusa_falda', sombrero: 'pelo_rodete_gris' });
const W10 = pj({ ropa: 'blusa_falda_marron', sombrero: 'panuelo_rojo' });
const CAP = pj({ ropa: 'traje', sombrero: 'bombin', extras: ['bigote'], calzado: 'zapato_marron' });
const DUE = pj({ ropa: 'traje', sombrero: 'galera', extras: ['barba_bigote_gris'] });
const ESC = pj({ ropa: 'vestido_verde', sombrero: 'pelo_rodete_marron' });
const OBRERAS = [W1, W2, W3, W4, W5, W6, W7, W8, W9, W10];
const TODOS = [...OBRERAS, CAP, DUE, ESC];
const oculto = { visible: false };
const TRABAJA = (t, f) => mezclar(ACERCA, POSES.quieto, 0.25 + 0.25 * Math.sin(t * 6 + f));
const CRUZA = [[[-0.27, 1.02], [-0.50, 0.78], [-0.12, 0.84]], [[0.27, 1.02], [0.50, 0.78], [0.12, 0.84]]];
const MEJILLA = [POSES.quieto[0], [[0.27, 1.02], [0.50, 1.20], [0.22, 1.52]]];      // mano en la mejilla
const SENALA_DER = POSES.senala;
const anda = (t, t0, t1, a, b) => { const u = lin(t, t0, t1), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), fase = Math.hypot(x - a[0], y - a[1]) / 0.62;
  return u > 0 && u < 1 ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };

// ---------- cámara ----------
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
k.shots([
  // FÁBRICA: la bandeja, el papel, el taller
  S(0, [-0.3, -1.9, 2.15], [-0.25, 1.7, 1.5], { des: 0.6 }),
  S(1.45, [1.25, -0.35, 1.55], [1.5, 0.95, 1.05], { foco: 1.35, des: 1.6 }),
  S(Math.max(firmarloT - 0.15, 2.9), [0.3, -3.6, 2.2], [0.0, 5.5, 1.6], { glide: true, des: 0.35 }),
  S(c[1], [-0.15, -1.5, 1.3], [-0.35, 1.5, 1.55], { foco: 2.5, des: 1.2 }),
  S(mandT - 0.25, [0.2, -0.6, 2.15], [0.1, 1.7, 1.85], { des: 0.6 }),
  S(c[2], [-0.4, -2.3, 2.1], [-0.55, 1.7, 1.65], { des: 0.45 }),
  S(rieT - 0.15, [-1.1, -0.9, 2.15], [-1.3, 1.6, 1.85], { des: 0.6 }),
  S(sacaT, [0.3, -0.4, 2.1], [0.1, 1.7, 1.8], { des: 0.6 }),
  S(c[3], [-2.1, 0.6, 2.45], [-2.0, 5.5, 2.6], { glide: true, des: 0.5 }),
  S(tardeT - 0.1, [-1.2, 2.0, 2.1], [-1.0, 4.0, 1.5], { des: 0.5 }),
  S(suciosT - 0.1, [1.9, 1.5, 2.0], [1.9, 4.0, 1.5], { glide: true, des: 0.5 }),
  // CALLE: la escritora
  S(c[4], [XC + 0.3, -3.2, 2.2], [XC, 6.0, 2.2], { cut: true, des: 0.35 }),
  S(escuchaT, [XC + 0.25, 0.6, 2.1], [XC + 0.25, 4.4, 1.85], { des: 0.5 }),
  S(periodicoT - 0.15, [XC - 0.75, 2.6, 2.0], [XC - 0.65, 4.0, 1.75], { foco: 1.4, des: 1.6 }),
  // FÁBRICA: el papel
  S(c[5], [0.9, -1.6, 2.15], [0.9, 1.8, 1.6], { cut: true, des: 0.45 }),
  S(papelT + 0.05, [0.6, -1.2, 2.0], [0.75, 1.55, 1.9], { des: 0.8 }),
  S(firmenT - 0.05, [0.5, -2.0, 2.1], [0.5, 1.8, 1.6], { des: 0.45 }),
  S(c[6], [-0.05, 0.1, 2.1], [0.05, 1.7, 1.85], { des: 0.6 }),
  S(c[6] + 0.9, [0.2, -3.4, 2.2], [0.1, 5.0, 1.6], { glide: true, des: 0.35 }),
  S(c[7], [1.3, -1.6, 2.15], [1.5, 3.0, 1.6], { des: 0.5 }),
  S(excusaT - 0.25, [1.9, 1.3, 2.15], [2.6, 5.4, 1.6], { des: 0.5 }),
  // CALLE: salen las 1.400
  S(c[8], [XC, -3.6, 2.0], [XC, 9.0, 2.5], { cut: true, des: 0.35 }),
  S(diaT + 0.1, [XC - 1.3, -1.6, 2.2], [XC - 0.2, 7.0, 1.9], { des: 0.35 }),
  S(milT + 0.1, [XC + 0.6, -0.8, 1.7], [XC, 6.0, 2.3], { des: 0.35 }),
  S(c[9], [XC - 0.1, 3.0, 4.2], [XC - 0.3, 9.0, 2.0], { des: 0.5 }),
  S(peroT - 0.1, [XC - 0.65, 1.3, 2.1], [XC - 0.7, 4.6, 1.85], { des: 0.5 }),
  S(multas9T - 0.15, [XC + 0.2, -2.4, 2.2], [XC, 6.5, 1.9], { des: 0.35 }),
  S(c[10], [XC - 0.8, -7.5, 2.2], [XC + 1.5, YF, 6.5], { des: 0.3 }),
  S(quietaT - 0.25, [XC + 0.7, -2.6, 2.0], [XC + 0.2, YF, 2.0], { des: 0.35 }),
  // FÁBRICA vacía
  S(c[11], [0.3, -3.4, 2.2], [0.0, 5.5, 1.6], { cut: true, des: 0.35 }),
  S(rie2T - 0.1, [-0.7, -0.5, 2.1], [-0.9, 2.2, 1.85], { des: 0.6 }),
  S(fosforoT - 0.3, [0.9, -0.3, 1.5], [0.4, 2.9, 1.05], { des: 0.6 }),
  // CALLE: la empresa cede
  S(c[12], [XC + 0.5, 4.0, 4.3], [XC + 0.5, YF, 2.5], { cut: true, des: 0.45 }),
  S(cedeT, [XC - 0.1, -2.2, 2.2], [XC, 7.0, 1.9], { des: 0.35 }),
  S(multas12T - 0.15, [XC + 0.95, 6.5, 3.6], [XC + 0.95, YF, 2.6], { foco: 2.1, des: 1.4 }),
  // COMEDOR
  S(c[13], [XM + 0.2, -3.0, 2.2], [XM, 5.5, 1.6], { cut: true, des: 0.35 }),
  S(venenoT - 0.35, [XM - 0.2, 0.0, 2.0], [XM - 0.15, 3.4, 1.5], { des: 0.5 }),
  S(c[14], [XM, -2.0, 2.6], [XM, 5.5, 2.7], { glide: true, des: 0.35 }),
  S(paisT - 0.35, [XM - 0.1, 2.05, 3.1], [XM - 0.1, 5.5, 3.2], { des: 0.5 }),
  S(c[15], [XM + 1.2, 0.95, 1.55], [XM + 1.25, 2.25, 1.15], { foco: 1.3, des: 1.8 }),
  S(Math.min(firmaronT + 0.2, END - 0.6), [XM + 0.5, -1.6, 2.05], [XM + 0.4, 3.0, 1.5], { glide: true, des: 0.45 }),
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size, html, off) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px';
  if (html) { o.el.innerHTML = html; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '1000px'; o.el.style.lineHeight = '1.1'; }
  if (off) o.off = off; return o; };
grande('LONDRES 1888', Math.max(c[1], 2.6), c[2] - 0.1, 80, 'LONDRES<br>1888', [540, 1250]);
grande('1.400', milT, c[9] - 0.1, 120, '1.400<br><span style="font-size:58px">OBRERAS</span>', [540, 380]);
grande('16 DE JULIO', cedeT, c[13] - 0.1, 72, '16 DE JULIO<br>1888', [540, 380]);
tag({ text: 'Fósforo blanco', en: [TR.x, TR.y, TZ + 0.1], off: [0, 240], from: c[1] + 0.2, to: c[2] - 0.1 });
tag({ text: 'Capataz', en: () => CAP.punto(0, 1.95), off: [120, -200], from: rieT, to: c[3] - 0.1 });
tag({ text: 'The Link, junio 1888', en: () => diario.getWorldPosition(new THREE.Vector3()), off: [0, -260], from: periodicoT, to: c[5] - 0.1 });
tag({ text: 'Despedida', en: () => W2.punto(0, 1.95), off: [-120, -200], from: excusaT, to: c[8] - 0.1 });
tag({ text: 'El dueño', en: () => DUE.punto(0, 1.95), off: [-150, -200], from: ofreceT, to: peroT - 0.1 });
tag({ text: 'Sin firmar', en: () => papelM.getWorldPosition(new THREE.Vector3()), off: [0, -330], from: nuncaT, to: END });

// ---------- sonidos ----------
for (let t = 0.2; t < c[2]; t += 0.55) sfx(t, 'tap', 0.2);
sfx(c[1] + 0.2, 'hiss', 0.35); sfx(rieT, 'pop', 0.3); sfx(c[3] + 0.2, 'tap', 0.45); sfx(tardeT, 'tap', 0.35); sfx(suciosT, 'tap', 0.35);
for (let t = c[4] + 0.2; t < c[5]; t += 0.6) sfx(t, 'step', 0.2);
sfx(periodicoT, 'puff', 0.3); sfx(papelT, 'puff', 0.4); sfx(firmenT, 'thud', 0.35); sfx(c[6] + 0.05, 'riser_to', 0.35);
sfx(despideT, 'thud', 0.45); sfx(excusaT + 0.6, 'thud', 0.35);
for (let t = c[8] + 0.1; t < c[10]; t += 0.32) sfx(t, 'step', 0.3);
sfx(quietaT - 0.4, 'thud', 0.6); sfx(quietaT - 0.25, 'clang', 0.4);
sfx(c[11] + 0.3, 'step', 0.3);
for (const d of [0.25, 0.6, 0.95]) sfx(c[12] + d, 'clang', 0.4);
sfx(cedeT + 0.2, 'pop', 0.4); sfx(c[13] + 0.3, 'tap', 0.3); sfx(sindT, 'roll', 0.35); sfx(c[15], 'riser', 0.35);

// ============================== línea de tiempo ==============================
function fabrica(t) {
  const vacia = t >= c[11];
  // vapor de la bandeja (no está con la fábrica vacía)
  vaporF.forEach((v, i) => { const u = ((t * 0.28) + v.f) % 1;
    ver(v.m, !vacia, TR.x + Math.cos(v.a) * 0.35 + 0.12 * Math.sin(t * 0.8 + i), TR.y + Math.sin(v.a) * 0.15, TZ + 0.1 + 1.1 * u, 0.12 + 0.28 * u, 0.12 + 0.28 * u, 0.26 * Math.sin(u * Math.PI)); });
  // el papel: en el pupitre, en la mano del capataz o de vuelta en el pupitre
  const enPupitre = () => { papelF.position.set(PU.x - 0.08, PU.y + 0.05, PZ + 0.29); papelF.rotation.set(-0.3, 0, 0); };
  if (vacia) {
    OBRERAS.forEach(p => p.posar(oculto)); enPupitre();
    const brC = t > rie2T ? ENCOGE : 'quieto';
    CAP.posar(vivo({ ...anda(t, c[11], c[11] + 1.2, [-2.6, 1.9], [-0.9, 1.6]), cara: t > rie2T ? 'triste' : 'serio', brazos: brC }, t, 10));
    return;
  }
  // obreras sentadas a la mesa: trabajan; con el papel paran y cruzan los brazos
  const SENT = [[W3, ASIENTOS[0]], [W4, ASIENTOS[1]], [W5, ASIENTOS[2]], [W2, ASIENTOS[3]]];
  SENT.forEach(([P, x], i) => {
    const base = { x: XF + x, y: 3.55, alto: -0.48 };
    if (P === W2 && t > despideT) {                                                     // la despedida se va por la puerta
      const t0 = despideT + 0.35; if (t > t0 + 1.8) { P.posar(oculto); return; }
      const pose = t < t0 ? { ...base } : anda(t, t0, t0 + 1.8, [base.x, 4.2], [XF + 2.75, 5.3]);
      P.posar(vivo({ ...pose, cara: 'triste', brazos: pose.brazos || 'quieto' }, t, i)); return;
    }
    const firmeza = t > c[6] ? 1 : 0;
    P.posar(vivo({ ...base, cara: t > c[6] ? 'serio' : t > c[5] ? 'sorpresa' : i % 2 ? 'normal' : 'neutro', brazos: firmeza ? CRUZA : TRABAJA(t, i * 1.3) }, t, i + 2));
  });
  // la protagonista, detrás de la bandeja
  let brW = TRABAJA(t, 0), caraW = 'neutro';
  if (t > mandT - 0.3 && t < c[3]) { brW = MEJILLA; caraW = t > rieT ? 'triste' : 'serio'; }
  else if (t > c[5] && t < c[6]) { brW = 'quieto'; caraW = 'sorpresa'; }
  else if (t >= c[6] && t < c[7]) { brW = CRUZA; caraW = 'enojado'; }
  else if (t >= c[7]) { brW = TAPA; caraW = 'triste'; }
  W1.posar(vivo({ x: TR.x, y: 1.7, cara: caraW, brazos: brW, ladeo: brW === MEJILLA ? 10 : 0 }, t, 0));
  // el capataz: se ríe, después lleva el papel y echa a una
  if (t < c[5]) {
    const rie = t > rieT - 0.1 && t < c[3];
    CAP.posar(vivo({ x: XF + lerp(-1.1, -0.55, prog(t, c[3] - 0.3, c[3] + 0.6)), y: 1.6, cara: rie ? 'feliz' : 'canchero', brazos: rie ? mezclar(POSES.jarras, POSES.quieto, 0.2) : t > c[3] ? SENALA_IZQ : 'jarras',
      alto: rie ? 0.05 * Math.abs(Math.sin(t * 13)) : 0, ladeo: rie ? 6 * Math.sin(t * 13) : 0 }, rie ? t * 0.3 : t, 10));
    enPupitre();
  } else if (t < c[7]) {
    const lleva = t > papelT - 0.2;
    const br = t > firmenT ? mezclar(POSES.saludo, ACERCA, 0.35) : lleva ? POSES.saludo : 'quieto';
    CAP.posar(vivo({ x: XF + (t > c[6] ? 1.15 : 0.95), y: 1.55, cara: t > c[6] ? 'enojado' : 'serio', brazos: br }, t, 10));
    if (lleva) { const h = manoMundo(CAP, br); papelF.position.set(h.x - 0.05, h.y - 0.08, h.z + 0.2); papelF.rotation.set(0, 0, 0.1); } else enPupitre();
  } else {
    const br = t > despideT - 0.1 ? SENALA_DER : 'jarras';
    CAP.posar(vivo({ x: XF + 0.95, y: 1.55, cara: 'enojado', brazos: br }, t, 10)); enPupitre();
  }
}

function calle(t) {
  // humo de la chimenea: se apaga cuando para la fábrica entera
  const kh = 1 - prog(t, c[10] + 0.3, quietaT);
  humoC.forEach((h, i) => { const u = ((t * 0.12) + h.f) % 1; ver(h.m, kh > 0.02, XC + 4.2 + 1.2 * Math.sin(u * 3 + i) + 3 * u, YF + 4, 22.5 + 9 * u, 2 + 4 * u, 2 + 4 * u, 0.75 * kh * (1 - u * u)); });
  // portón: abierto, se cierra en la frase 11
  const cierra = prog(t, c[10] + 0.4, quietaT - 0.3);
  hojas.forEach((g, i) => { g.rotation.z = (i ? -1 : 1) * rad(85) * (1 - cierra); });
  aviso.visible = t >= c[12]; aviso.scale.setScalar(t >= c[12] ? popIn(t, c[12] + 0.2, 999) : 0.001);
  [W4, W5, W6, W7, W8, W9, W10].forEach(p => p.posar(oculto));
  if (t < c[5]) {                                                                     // la escritora con dos obreras
    const lee = t > periodicoT - 0.3;
    const br = lee ? mezclar(POSES.saludo, ACERCA, 0.4) : mezclar(POSES.quieto, ACERCA, 0.6);
    ESC.posar(vivo({ ...anda(t, c[4], c[4] + 1.0, [XC - 2.2, 4.2], [XC - 0.65, 4.2]), cara: lee ? 'serio' : 'normal', brazos: br }, t, 12));
    const h = manoMundo(ESC, br); diario.visible = true; diario.position.set(h.x, h.y - 0.08, h.z + (lee ? 0.25 : 0.05)); diario.rotation.set(lee ? 0 : -1.2, 0, 0); diario.scale.setScalar(lee ? 1 : 0.6);
    W1.posar(vivo({ x: XC + 0.55, y: 4.3, cara: lee ? 'sorpresa' : 'triste', brazos: lee ? 'quieto' : MEJILLA }, t, 0));
    W3.posar(vivo({ x: XC + 1.25, y: 5.0, cara: 'serio', brazos: CRUZA }, t, 3));
    return;
  }
  diario.visible = false; ESC.posar(oculto);
  // la salida: salen por el portón y se quedan en la calle
  const MULT = [[W1, -0.75, 3.6], [W3, 0.55, 3.3], [W4, 1.55, 4.6], [W5, -1.65, 4.8], [W6, 0.0, 5.6], [W7, -0.85, 6.6], [W8, 1.0, 6.8], [W9, -1.9, 7.4], [W10, 1.9, 7.6], [W2, -1.2, 7.9]];
  const fin = t >= c[12], cede = fin && t > cedeT;
  MULT.forEach(([P, x, y], i) => {
    const t0 = c[8] + 0.05 + i * 0.28;
    const pose = t < c[10] + 999 ? anda(t, t0, t0 + 1.5, [XC + x * 0.3, YF + 1.2], [XC + x, y]) : { x: XC + x, y };
    if (t < t0) { P.posar(oculto); return; }
    let cara = 'serio', br = pose.brazos || 'quieto';
    if (!pose.brazos) {
      if (t >= c[9] && t < c[10]) { br = i === 0 ? 'jarras' : i % 3 === 0 ? CRUZA : 'quieto'; cara = i === 0 ? 'enojado' : 'serio'; if (P === W2) { br = 'quieto'; cara = 'serio'; } }
      if (t >= c[10] && t < c[12]) { br = CRUZA; cara = i % 2 ? 'canchero' : 'serio'; }
      if (cede) { br = ARRIBA; cara = 'feliz'; }
    }
    P.posar(vivo({ ...pose, cara, brazos: br, alto: (pose.alto || 0) + (cede ? hop(t, cedeT + 0.1 + (i % 4) * 0.12, 0.18, 0.4) : 0) }, t, i));
  });
  // el dueño: ofrece en la frase 10, clava el aviso al final
  if (t >= c[9] && t < c[10]) DUE.posar(vivo({ x: XC - 0.75, y: 9.1, cara: t > peroT ? 'sorpresa' : 'canchero', brazos: t > peroT ? ENCOGE : POSES.abierto }, t, 11));
  else if (fin) DUE.posar(vivo({ x: XC + (t > cedeT ? -0.5 : 0.0), y: YF - 0.9, cara: 'serio', brazos: t < cedeT ? mezclar(POSES.saludo, ACERCA, 0.5 + 0.5 * Math.sin(t * 14)) : 'quieto' }, t, 11));
  else DUE.posar(oculto);
  if (t >= c[9] && t < c[10]) W2.posar(vivo({ x: XC + 0.2, y: 8.5, cara: 'serio', brazos: 'quieto' }, t, 1));
}

function comedor(t) {
  const SENT = [[W3, -1.65], [W4, -0.55], [W5, 0.55], [W2, 1.65]];
  SENT.forEach(([P, x], i) => P.posar(vivo({ x: XM + x, y: 3.35, alto: -0.48, cara: t > sindT ? 'feliz' : i % 2 ? 'sonrisa' : 'normal', brazos: t > sindT && t < c[15] ? ARRIBA : TRABAJA(t * 0.6, i) }, t, i + 2)));
  W1.posar(vivo({ x: XM - 0.2, y: 1.8, cara: t >= c[15] ? 'canchero' : 'feliz', brazos: t >= c[15] ? 'jarras' : t > sindT ? SENALA_IZQ.map(a => a.map(p => [p[0], p[1]])) : 'quieto' }, t, 0));
  W6.posar(vivo({ x: XM - 1.5, y: 1.95, cara: 'sonrisa', brazos: t > sindT ? ARRIBA : 'quieto' }, t, 5));
  telaB.scale.z = Math.max(0.02, prog(t, sindT - 0.2, sindT + 0.6)); telaB.visible = t > sindT - 0.25;
}

k.run(t => {
  const x = camera.position.x, on = X => Math.abs(x - X) < 30;
  TODOS.forEach(p => p.posar(oculto)); diario.visible = false;
  gF.visible = on(XF); gC.visible = on(XC); gM.visible = on(XM);
  if (on(XF)) fabrica(t);
  if (on(XC)) calle(t);
  if (on(XM)) comedor(t);
});
