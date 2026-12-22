// "Les levantaron los PUENTES… y cruzaron el río igual" (@lavozdelaburo, lote lvdl-2, orden 10): el 17 de octubre
// de 1945 contado desde la calle. Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha,
// y hacia el fondo, z arriba. Decorados, uno al lado del otro en x:
//   RIACHUELO (0): el puente basculante (sube y baja), el bote, la balsa y el que cruza a nado; al final, la columna cruza.
//   CAMINO (60): la calle del frigorífico a la madrugada: la columna, el capataz, el diario, el sobre; en diciembre, el aguinaldo.
//   PLAZA (-60): la Plaza de Mayo: la fuente, la Casa Rosada con el balcón, el Cabildo con el reloj; de día y de noche.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, back, popIn, hop, settle, vivo, camina, habla, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';

const k = await montar('diecisiete');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(17), entre = (a, b) => a + (b - a) * azar();
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const CX = 60, PX = -60, BANCO = 1.2;                         // altura de la costa del Riachuelo sobre el agua

// ---------- tiempos ----------
const levT = at('levantaron'), cruT = at('cruzaron', c[0]), iguT = at('igual', c[0]);
const camT = at('caminando', c[1]), madT = at('madrugada', c[1]);
const capT = at('capataz', c[2]), rieT = at('rie', c[2]), pieT = at('pie', c[2]), pteT = at('puente', c[2]);
const friT = at('frigorificos', c[3]), berT = at('berisso', c[3]), fabT = at('fabricas', c[3]), aveT = at('avellaneda', c[3]);
const entT = at('entran', c[4]), fab4T = at('fabrica', c[4]), sacT = at('sacando', c[4]), compT = at('companeros', c[4]);
const motT = at('motivo', c[5]), detT = at('detenido', c[5]), secT = at('exsecretario', c[5]);
const encT = at('encima', c[6]), pagT = at('pagado', c[6]), ferT = at('feriado', c[6]);
const colT = at('columna', c[7]), creT = at('crece', c[7]), riaT = at('riachuelo', c[7]);
const polT = at('policia', c[8]), levaT = at('levanta', c[8]), pue8T = at('puentes', c[8]);
const cru9T = at('cruzan', c[9]), boteT = at('bote', c[9]), balT = at('balsa', c[9]), nadoT = at('nado', c[9]);
const bajT = at('bajan', c[10]), ent10T = at('entran', c[10]), ropT = at('ropa', c[10]);
const tarT = at('tarde', c[11]), desT = at('desbordada', c[11]), calT = at('calor', c[11]);
const cuenT = at('cuente', c[12]);
const zapT = at('zapatos', c[13]), piesT = at('pies', c[13]), fueT = at('fuente', c[13]);
const nadieT = at('nadie', c[14]), espT = at('esperan', c[14]), nocT = at('noche', c[14]);
const onceT = at('once', c[15]), libT = at('liberan', c[15]), balcT = at('balcon', c[15]);
const mesT = at('meses', c[16]), decT = at('decreto', c[16]), aguT = at('aguinaldo', c[16]), salT = at('salario', c[16]);
const freT = at('freno', c[17]);

// ---------- materiales, piezas y objetos ----------
const [adoquin, vereda, ladrillo, chapa, tablas, revoque, revoque2, muro, rosa, blancoPared, piso] = await Promise.all([
  L.pbr('cobblestone_01', 0.8), L.pbr('asphalt_02', 0.25, [1.05, 1.0, 0.95]), L.pbr('brick_wall_001', 0.3),
  L.pbr('corrugated_iron', 0.3, [0.75, 0.68, 0.62]), L.pbr('brown_planks_05', 0.4), L.pbr('beige_wall_001', 0.25, [1.0, 0.88, 0.70]),
  L.pbr('beige_wall_001', 0.25, [0.80, 0.88, 0.82]), L.pbr('brick_wall_001', 0.3, [1.2, 1.05, 0.95]), L.pbr('beige_wall_001', 0.22, [1.25, 0.70, 0.66]),
  L.pbr('beige_wall_001', 0.22, [1.15, 1.12, 1.05]), L.pbr('asphalt_02', 0.3, [1.25, 1.18, 1.08])]);
const acero = toon([0.22, 0.33, 0.30], 0.6), aceroOsc = toon([0.12, 0.18, 0.17], 0.6);
const madera = toon([0.55, 0.33, 0.16], 0.65), maderaOsc = toon([0.32, 0.18, 0.08], 0.6), piedra = toon([0.80, 0.78, 0.72], 0.72);
const papel = toon([0.97, 0.95, 0.88], 0.85), sobreMat = toon([0.88, 0.76, 0.52], 0.8);
const marco = liso([0.10, 0.08, 0.06], 0.5), vidrio = liso([0.04, 0.05, 0.07], 0.08, [0.55, 0.70, 0.90], 0.15), hierro = liso([0.05, 0.05, 0.05], 0.4);
const agua = liso([0.04, 0.08, 0.065], 0.38), aguaFuente = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(0.25, 0.55, 0.70), roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false });
const luzVentana = liso([1, 0.85, 0.5], 0.5, [1, 0.78, 0.40], 0.0);
await Promise.all([L.cargarPiezas(), L.cargarObjetos(['Barrel_01', 'wooden_crate_01', 'old_military_crate', 'metal_trash_can', 'hand_truck', 'modular_electricity_poles', 'industrial_wall_lamp', 'wooden_bucket_01'])]);

const { bolaTex, aroTex, chispaTex, cruzTex, figura, ver, manoMundo } = efectos(L);
const { ventana, arbol, HOJA, copas } = decorado(L, { marco, vidrio, repisa: ladrillo });
const VERDE = [toon([0.25, 0.52, 0.18], 0.65), toon([0.35, 0.62, 0.20], 0.65), toon([0.20, 0.45, 0.16], 0.65)];

// ============================== RIACHUELO ==============================
const gRio = en(new THREE.Group()); mundo.add(gRio);
caja([80, 12.4, 0.2], [0, 10, -0.1], agua);
caja([80, 24, 1.3], [0, -8, 0.55], adoquin); caja([80, 0.3, 1.4], [0, 3.9, 0.55], muro);            // costa de Avellaneda
caja([80, 20, 1.3], [0, 26, 0.55], adoquin); caja([80, 0.3, 1.4], [0, 16.1, 0.55], muro);          // costa de la Capital
caja([7, 24, 0.06], [0, -8, BANCO + 0.03], vereda); caja([7, 20, 0.06], [0, 26, BANCO + 0.03], vereda);
// las ondas del agua
const ondas = Array.from({ length: 34 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(entre(0.8, 2.2), 0.05), plano([0.40, 0.50, 0.45])); m.position.set(entre(-30, 30), entre(4.6, 15.6), 0.02);
  gRio.add(m); m.userData = { x0: m.position.x, v: entre(0.3, 0.7) }; return m; });
// el puente basculante: dos hojas de acero que se levantan desde cada costa
function hoja(py, s) {
  const g = new THREE.Group(); g.position.set(0, py, BANCO); gRio.add(g); const LH = 6.05;
  caja([7, LH, 0.35], [0, s * LH / 2, 0], acero, [0, 0, 0], g); for (let i = 0; i < 7; i++) caja([6.8, 0.18, 0.3], [0, s * (0.4 + i * 0.85), -0.3], aceroOsc, [0, 0, 0], g); caja([0.25, LH, 0.3], [0, s * LH / 2, -0.3], aceroOsc, [0, 0, 0], g); caja([6.6, LH, 0.04], [0, s * LH / 2, 0.19], toon([0.30, 0.30, 0.30], 0.7), [0, 0, 0], g);
  for (const sx of [-3.45, 3.45]) {
    caja([0.2, LH, 0.2], [sx, s * LH / 2, 1.35], acero, [0, 0, 0], g); caja([0.22, LH, 0.3], [sx, s * LH / 2, 0.3], acero, [0, 0, 0], g);
    for (let i = 0; i <= 6; i++) { const y0 = s * i * LH / 6; caja([0.14, 0.14, 1.1], [sx, y0, 0.85], aceroOsc, [0, 0, 0], g);
      if (i < 6) caja([0.11, 0.11, 1.45], [sx, s * (i + 0.5) * LH / 6, 0.85], aceroOsc, [rad(i % 2 ? 38 : -38), 0, 0], g); }
  }
  return g;
}
const hojaA = hoja(4.0, 1), hojaB = hoja(16.0, -1);
for (const [py, sx] of [[4.0, 4.4], [16.0, -4.4], [16.0, 4.4]]) {                                // torres de las costas (la de acá a la izquierda no: tapa el gancho)
  const dy = py < 10 ? -1.0 : 1.0;
  caja([1.4, 2.0, 5.2], [sx, py + dy, BANCO + 2.6], ladrillo); caja([1.7, 2.3, 0.3], [sx, py + dy, BANCO + 5.3], maderaOsc);
  caja([0.06, 0.8, 0.9], [sx + (sx < 0 ? 0.72 : -0.72), py + dy, BANCO + 3.6], vidrio);
}
const letreroPte = texto('PUENTE PUEYRREDÓN', 0.32, '#f3e2b8', { padre: gRio }); letreroPte.position.set(-4.4, 16.0 - 0.02, BANCO + 4.4); letreroPte.scale.setScalar(0.85);
caja([3.6, 0.06, 0.55], [-4.4, 16.0, BANCO + 4.4], maderaOsc);
// la palanca del puente (la maneja el vigilante)
const PAL = V3(6.6, 2.2, BANCO);
caja([0.6, 0.6, 1.0], [PAL.x, PAL.y, BANCO + 0.5], hierro); const palanca = new THREE.Group(); palanca.position.set(PAL.x, PAL.y - 0.32, BANCO + 0.9); gRio.add(palanca);
caja([0.08, 0.08, 0.9], [0, 0, 0.45], toon([0.75, 0.15, 0.12], 0.6), [0, 0, 0], palanca);
// la costa de enfrente: galpones y chimeneas
for (let i = 0; i < 7; i++) { const x = -30 + i * 9 + (i > 3 ? 4 : 0); if (Math.abs(x) < 6) continue;
  const h = entre(5, 8); caja([7.5, 7, h], [x, 23.5, BANCO + h / 2], i % 2 ? ladrillo : muro); caja([7.9, 7.4, 0.3], [x, 23.5, BANCO + h + 0.15], chapa);
  for (let j = 0; j < 3; j++) caja([1.2, 0.1, 1.4], [x - 2.4 + j * 2.4, 19.98, BANCO + h * 0.55], vidrio); }
for (const [x, y, h] of [[-14, 28, 16], [12, 29, 18], [26, 27, 14]]) { cil(0.75, h, [x, y, BANCO + h / 2], ladrillo); cil(0.9, 0.5, [x, y, BANCO + h], hierro); }
// la costa de acá: postes, cajones, faroles
for (const x of [-12, 9, 18]) traer('modular_electricity_poles', [x, 2.6, BANCO], rad(90));
traer('Barrel_01', [-17.5, 2.8, BANCO], 0.3); traer('Barrel_01', [-16.8, 3.2, BANCO], 1.2); traer('wooden_crate_01', [10.5, 2.9, BANCO], 0.4); traer('old_military_crate', [-15, 3.0, BANCO], 0.6);
for (const x of [-20, -26, 14, 24]) arbol(x, -3.5, 5.5, [HOJA[3], VERDE[0], HOJA[3]], gRio);
for (const x of [-24, -8, 16, 30]) arbol(x, 32, 7, [VERDE[0], VERDE[1], HOJA[3]], gRio);
// el bote, la balsa y los remos
function bote() {
  const g = new THREE.Group(); gRio.add(g);
  caja([1.4, 3.0, 0.6], [0, 0, 0.12], madera, [0, 0, 0], g); caja([0.99, 0.99, 0.6], [0, 1.5, 0.12], madera, [0, 0, rad(45)], g);
  caja([1.5, 3.1, 0.1], [0, 0, 0.45], maderaOsc, [0, 0, 0], g); caja([1.05, 1.05, 0.1], [0, 1.55, 0.45], maderaOsc, [0, 0, rad(45)], g);
  const remos = [-1, 1].map(s => { const r = new THREE.Group(); r.position.set(s * 0.72, -0.2, 0.5); g.add(r); caja([1.9, 0.06, 0.06], [s * 0.85, 0, 0], madera, [0, 0, 0], r); caja([0.5, 0.18, 0.03], [s * 1.75, 0, 0], madera, [0, 0, 0], r); return r; });
  return { g, remos };
}
const BOTE = bote();
const balsa = new THREE.Group(); gRio.add(balsa);
for (let i = 0; i < 6; i++) caja([2.4, 0.38, 0.2], [0, -1.0 + i * 0.4, 0.05], i % 2 ? madera : maderaOsc, [0, 0, 0], balsa);
for (const y of [-0.8, 0.8]) caja([2.6, 0.14, 0.12], [0, y, 0.2], maderaOsc, [0, 0, 0], balsa);
const pertiga = cil(0.035, 3.4, [0, 0, 0], madera, 8);
const salpica = Array.from({ length: 10 }, () => figura(bolaTex, [0.95, 1.0, 1.0], gRio)), aros = Array.from({ length: 6 }, () => figura(aroTex, [0.85, 0.95, 1.0], gRio));
const BOTE_X = -7.4, BALSA_X = -10.8, NADO_X = -4.6;

// ============================== CAMINO: la calle del frigorífico ==============================
const gCam = en(new THREE.Group()); mundo.add(gCam);
caja([12, 60, 0.2], [CX, 14, -0.1], adoquin);
for (const s of [-1, 1]) caja([2.4, 60, 0.26], [CX + s * 6.2, 14, 0.03], vereda);
caja([8, 44, 7], [CX - 11.4, 16, 3.5], ladrillo); caja([8.4, 44.4, 0.5], [CX - 11.4, 16, 7.2], muro);   // el frigorífico
const PORTON = V3(CX - 7.35, 5.0, 0);
caja([0.2, 4.2, 3.8], [CX - 7.32, PORTON.y, 1.9], liso([0.06, 0.04, 0.03], 0.7)); caja([0.35, 4.8, 0.4], [CX - 7.3, PORTON.y, 4.0], maderaOsc);
for (const dy of [-2.25, 2.25]) caja([0.4, 0.35, 4.2], [CX - 7.28, PORTON.y + dy, 2.1], maderaOsc);
caja([0.15, 14, 1.4], [CX - 7.3, 12, 8.4], liso([0.82, 0.74, 0.52], 0.8)); caja([0.2, 14.4, 0.2], [CX - 7.3, 12, 9.15], maderaOsc);
const letreroFri = texto('FRIGORÍFICO', 0.95, '#8c1d18', { padre: gCam }); letreroFri.position.set(CX - 7.2, 12, 8.4); letreroFri.rotation.z = rad(90);
for (let i = 0; i < 6; i++) ventana(CX - 7.38, 9 + i * 3.2, 4.6, 1.3, 1.8, -1);
cil(0.9, 20, [CX - 13, 24, 10], ladrillo); cil(1.05, 0.6, [CX - 13, 24, 20], hierro);
// el almanaque y el aviso, en la pared junto al portón
const ALM = V3(CX - 7.2, 2.0, 1.85);
caja([0.06, 0.9, 1.15], [ALM.x, ALM.y, ALM.z], papel); caja([0.07, 0.96, 0.22], [ALM.x + 0.01, ALM.y, ALM.z + 0.5], toon([0.75, 0.12, 0.10], 0.6));
const almMes = texto('OCTUBRE', 0.11, '#ffffff', { padre: gCam }); almMes.position.set(ALM.x + 0.06, ALM.y, ALM.z + 0.5); almMes.rotation.z = rad(90);
const almDia = texto('12', 0.42, '#1d2a52', { padre: gCam }); almDia.position.set(ALM.x + 0.06, ALM.y, ALM.z - 0.05); almDia.rotation.z = rad(90);
const almFer = texto('FERIADO', 0.09, '#b5231d', { padre: gCam }); almFer.position.set(ALM.x + 0.06, ALM.y, ALM.z - 0.4); almFer.rotation.z = rad(90);
const cruzAlm = figura(cruzTex, [1, 1, 1], gCam);
// las casas de enfrente y otra fábrica al fondo
for (let i = 0; i < 5; i++) { const y = -2 + i * 6.4, h = entre(4.6, 6.0);
  caja([4, 6.0, h], [CX + 9.4, y, h / 2], i % 2 ? revoque2 : revoque); caja([4.4, 6.4, 0.25], [CX + 9.4, y, h + 0.1], ladrillo);
  ventana(CX + 7.37, y - 1.5, 2.6, 1.1, 1.5, 1); ventana(CX + 7.37, y + 1.5, 2.6, 1.1, 1.5, 1); caja([0.15, 1.2, 2.3], [CX + 7.36, y, 1.15], tablas); }
caja([18, 6, 8], [CX + 2, 42, 4], ladrillo); caja([8, 0.15, 1.2], [CX + 2, 38.9, 6.8], liso([0.82, 0.74, 0.52], 0.8));
texto('TALLERES', 0.75, '#1d2a52', { padre: gCam }).position.set(CX + 2, 38.8, 6.8);
cil(0.7, 16, [CX + 8, 44, 8], ladrillo);
for (const y of [0, 14, 28]) traer('modular_electricity_poles', [CX + 7.0, y, 0.15], rad(90));
for (const y of [3, 17]) traer('industrial_wall_lamp', [CX - 7.25, y, 4.9], rad(90));
traer('Barrel_01', [CX - 6.4, 1.0, 0.16], 0.4); traer('wooden_crate_01', [CX - 6.5, 8.6, 0.16], 0.3); traer('hand_truck', [CX - 6.2, 9.8, 0.16], 2.4);
for (const y of [6, 20, 32]) arbol(CX + 6.6, y, 5.5, [HOJA[3], VERDE[0], VERDE[1]], gCam);
// el diario y el sobre de la paga (se mueven con la mano de quien los tiene)
const diario = new THREE.Group(); gCam.add(diario); caja([0.62, 0.012, 0.44], [0, 0, 0], papel, [0, 0, 0], diario);
texto('DETENIDO', 0.085, '#111111', { padre: diario }).position.set(0, -0.012, 0.13); texto('EN MARTÍN GARCÍA', 0.045, '#333333', { padre: diario }).position.set(0, -0.012, 0.03);
for (let i = 0; i < 4; i++) caja([0.25, 0.005, 0.015], [(i % 2 ? 0.15 : -0.15), -0.008, -0.07 - Math.floor(i / 2) * 0.06], toon([0.4, 0.4, 0.4], 0.8), [0, 0, 0], diario);
const sobre = new THREE.Group(); gCam.add(sobre); caja([0.36, 0.012, 0.2], [0, 0, 0], sobreMat, [0, 0, 0], sobre);
const sobreTxt = texto('PAGA', 0.06, '#5a3a1a', { padre: sobre }); sobreTxt.position.set(0, -0.012, 0.02);
const sobreAgu = new THREE.Group(); gCam.add(sobreAgu); caja([0.72, 0.012, 0.4], [0, 0, 0], sobreMat, [0, 0, 0], sobreAgu);
texto('AGUINALDO', 0.095, '#1d2a52', { padre: sobreAgu }).position.set(0, -0.012, 0.02);
const monedas = Array.from({ length: 8 }, () => figura(bolaTex, [1.6, 1.3, 0.4], gCam));

// ============================== PLAZA DE MAYO ==============================
const gPla = en(new THREE.Group()); mundo.add(gPla);
caja([60, 50, 0.2], [PX, 10, -0.1], piso);
for (const x of [-9, 9]) caja([1.6, 40, 0.02], [PX + x, 8, 0.005], toon([0.68, 0.62, 0.52], 0.8));
// la Casa Rosada, al fondo
const rosaT = toon([0.98, 0.60, 0.56], 0.78), rosaOsc = toon([0.85, 0.48, 0.45], 0.75);
caja([36, 3, 13], [PX, 25, 6.5], rosa); caja([36, 0.06, 13], [PX, 23.47, 6.5], rosaT); caja([36.6, 3.4, 0.6], [PX, 24.9, 13.2], rosaOsc); caja([36.4, 3.2, 0.4], [PX, 24.9, 6.6], rosaOsc);
for (let i = 0; i < 13; i++) { const x = PX - 16.2 + i * 2.7; if (Math.abs(x - PX) < 1.6) continue;
  caja([1.3, 0.1, 2.6], [x, 23.46, 2.2], liso([0.08, 0.05, 0.05], 0.6)); caja([1.1, 0.1, 1.8], [x, 23.46, 9.0], vidrio);
  caja([0.35, 0.35, 12.6], [x + 1.35, 23.4, 6.5], rosa); }
caja([3.4, 0.1, 4.2], [PX, 23.46, 2.1], liso([0.06, 0.04, 0.04], 0.6));                        // la entrada
const BALCON = V3(PX, 22.7, 7.0);
caja([4.6, 1.6, 0.3], [PX, 22.75, 6.85], blancoPared); for (let i = 0; i <= 10; i++) caja([0.08, 0.08, 0.8], [PX - 2.2 + i * 0.44, 22.0, 7.4], blancoPared);
caja([4.6, 0.12, 0.12], [PX, 22.0, 7.82], blancoPared);
const puertaBalcon = caja([1.8, 0.1, 2.6], [PX, 23.44, 8.3], luzVentana); const ventanasLuz = [puertaBalcon];
for (const dx of [-5.4, 5.4, -10.8, 10.8]) ventanasLuz.push(caja([1.1, 0.08, 1.8], [PX + dx, 23.42, 9.0], luzVentana));
// el Cabildo, a la izquierda, con el reloj
const CAB = V3(PX - 16, 17, 0);
caja([10, 4, 8], [CAB.x, CAB.y, 4], blancoPared); caja([10.4, 4.4, 0.4], [CAB.x, CAB.y, 8.2], toon([0.62, 0.30, 0.20], 0.6));
for (let i = 0; i < 4; i++) { caja([1.4, 0.1, 2.6], [CAB.x - 3.6 + i * 2.4, CAB.y - 2.02, 1.6], liso([0.08, 0.06, 0.05], 0.6)); caja([1.4, 0.1, 1.8], [CAB.x - 3.6 + i * 2.4, CAB.y - 2.02, 5.6], vidrio); }
caja([3, 3, 6], [CAB.x, CAB.y, 11], blancoPared); caja([3.3, 3.3, 0.5], [CAB.x, CAB.y, 14.2], toon([0.62, 0.30, 0.20], 0.6));
const RELOJ = V3(CAB.x, CAB.y - 1.56, 11.6);
const esfera = cil(0.95, 0.1, [RELOJ.x, RELOJ.y, RELOJ.z], papel, 36); esfera.rotation.x = Math.PI / 2;
const aroReloj = cil(1.05, 0.06, [RELOJ.x, RELOJ.y + 0.03, RELOJ.z], maderaOsc, 36); aroReloj.rotation.x = Math.PI / 2;
for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; caja([0.07, 0.03, i % 3 ? 0.12 : 0.22], [RELOJ.x + 0.78 * Math.sin(a), RELOJ.y - 0.07, RELOJ.z + 0.78 * Math.cos(a)], plano([0.08, 0.06, 0.05]), [0, a, 0]); }
const manecilla = (largo, ancho) => { const g = new THREE.Group(); g.position.set(RELOJ.x, RELOJ.y - 0.1, RELOJ.z); gPla.add(g); caja([ancho, 0.03, largo], [0, 0, largo / 2 - 0.08], plano([0.06, 0.05, 0.05]), [0, 0, 0], g); return g; };
const horaria = manecilla(0.5, 0.09), minutera = manecilla(0.75, 0.06);
// la Pirámide y los árboles
caja([1.6, 1.6, 1.2], [PX - 4, 14, 0.6], piedra); const pir = new THREE.Mesh(new THREE.ConeGeometry(0.75, 8, 4).rotateX(Math.PI / 2), piedra); pir.position.set(PX - 4, 14, 5.2); pir.rotation.z = rad(45); pir.castShadow = true; gPla.add(pir);
for (const [x, y, a] of [[PX - 13, 6, 6], [PX + 13, 6, 6.5], [PX - 14, 26, 7], [PX + 15, 14, 7], [PX + 20, 24, 6]]) arbol(x, y, a, VERDE, gPla);
// la fuente
const FU = V3(PX + 3.2, 4.2, 0), RF = 2.4;
const piedraF = toon([0.68, 0.64, 0.58], 0.7); piedraF.side = THREE.DoubleSide;
for (const [r, mat] of [[RF, piedraF], [RF - 0.2, toon([0.50, 0.50, 0.48], 0.7)]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.55, 72, 1, true).rotateX(Math.PI / 2), mat); m.material.side = THREE.DoubleSide; m.position.set(FU.x, FU.y, 0.275); m.castShadow = m.receiveShadow = true; gPla.add(m); }
const tapaF = new THREE.Mesh(new THREE.RingGeometry(RF - 0.2, RF, 72), piedraF); tapaF.position.set(FU.x, FU.y, 0.55); gPla.add(tapaF);
cil(RF - 0.2, 0.04, [FU.x, FU.y, 0.02], toon([0.18, 0.34, 0.42], 0.8), 48);
const aguaF = new THREE.Mesh(new THREE.CircleGeometry(RF - 0.2, 72), aguaFuente); aguaF.position.set(FU.x, FU.y, 0.42); aguaF.renderOrder = 3; gPla.add(aguaF);
cil(0.26, 1.0, [FU.x, FU.y, 0.7], piedra, 20); cil(0.7, 0.16, [FU.x, FU.y, 1.2], piedra, 32); cil(0.58, 0.04, [FU.x, FU.y, 1.29], aguaFuente, 32); cil(0.1, 0.4, [FU.x, FU.y, 1.45], piedra, 12);
const bordeF = new THREE.Mesh(new THREE.TorusGeometry(RF - 0.06, 0.09, 8, 64), toon([0.70, 0.68, 0.62], 0.7)); bordeF.position.set(FU.x, FU.y, 0.56); gPla.add(bordeF);
const chorros = Array.from({ length: 14 }, (_, i) => ({ m: figura(bolaTex, [0.85, 0.95, 1.05], gPla), a: i * 0.45, f: entre(0, 1) }));
const arosFuente = Array.from({ length: 6 }, () => figura(aroTex, [0.85, 0.95, 1.0], gPla));
const zapatos = [];
for (const dx of [-1.6, -1.45, 0.25, 0.38, 1.82, 1.94]) { const z = caja([0.13, 0.28, 0.1], [FU.x + dx, FU.y + Math.sqrt(2.25 * 2.25 - dx * dx), 0.6], toon([0.30, 0.17, 0.08], 0.6)); z.visible = false; zapatos.push(z); }
const solDibujo = figura(chispaTex, [1.3, 1.1, 0.5], gPla), gotas = Array.from({ length: 4 }, () => figura(bolaTex, [0.7, 0.9, 1.3], gPla));
en(null);

// la noche: un velo azul que multiplica (los carteles quedan encima)
const noche = document.createElement('div');
noche.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;opacity:0;mix-blend-mode:multiply;background:linear-gradient(#232a5c,#3b4a86 55%,#4e5a8e)';
document.body.insertBefore(noche, document.getElementById('lines'));
const luzBalcon = figura(bolaTex, [1.6, 1.25, 0.6]), farolesNoche = Array.from({ length: 6 }, () => figura(bolaTex, [1.5, 1.15, 0.55]));

// ============================== personajes ==============================
const pj = o => personaje({ manos: 'mano', calzado: 'bota', ...o });
const PRO = pj({ ropa: 'descamisado', sombrero: 'pelo_negro', extras: ['bigote'] });                 // el protagonista
const OBR = pj({ ropa: 'blusa_falda', sombrero: 'panuelo_rojo', manos: 'mano_clara', calzado: 'zapato' });
const CH1 = pj({ ropa: 'chaleco', sombrero: 'boina', extras: ['bigote'] });
const CH2 = pj({ ropa: 'chaleco_marron', sombrero: 'gorra_gris' });
const DEL = pj({ ropa: 'delantal_cuero', sombrero: 'pelo_marron', extras: ['barba_bigote_negra'] });  // obrero del frigorífico
const DE2 = pj({ ropa: 'descamisado', sombrero: 'gorra_marron' });
const MAM = pj({ ropa: 'mameluco', sombrero: 'gorra_azul' });
const OB2 = pj({ ropa: 'blusa_falda_marron', sombrero: 'pelo_rodete_marron', manos: 'mano_clara', calzado: 'zapato' });
const AZU = pj({ ropa: 'azul', sombrero: 'gorra_marron', extras: ['barba_bigote_gris'] });
const CAP = pj({ ropa: 'traje_marron', sombrero: 'canotier', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' });   // capataz
const POL = pj({ ropa: 'policia', sombrero: 'gorra_policia', extras: ['bigote'], manos: 'mano_clara' });                    // vigilante
const ROPAS = [['descamisado', 'boina'], ['chaleco', 'gorra_gris'], ['gris', 'gorra_marron'], ['camisa', 'pelo_negro'], ['blusa_falda', 'panuelo_azul'], ['mameluco', 'gorra_azul'],
  ['descamisado', 'pelo_marron'], ['chaleco_marron', 'boina'], ['azul', 'gorra_gris'], ['blusa_falda_marron', 'pelo_largo_negro'], ['camisa', 'gorra_marron'], ['descamisado', 'gorra_azul'],
  ['gris', 'boina'], ['chaleco', 'pelo_marron'], ['blusa_falda', 'pelo_rodete_marron'], ['azul', 'pelo_negro'], ['descamisado', 'gorra_gris'], ['remera', 'boina']];
const EXT = ROPAS.map(([ropa, sombrero], i) => pj({ ropa, sombrero, extras: i % 3 === 0 ? ['bigote'] : i % 5 === 1 ? ['barba_bigote_negra'] : [],
  ...(ropa.startsWith('blusa') ? { manos: 'mano_clara', calzado: 'zapato' } : {}) }));
const OBREROS = [PRO, OBR, CH1, CH2, DEL, DE2, MAM, OB2, AZU];
const TODOS = [...OBREROS, CAP, POL, ...EXT];
const SENTADOS = [[PRO, -1.2], [OBR, 0.6], [DEL, 1.4]];                                          // en el borde de la fuente
const oculto = { visible: false };
const SENTADA = [-1, 1].map(s => [[s * 0.14, 1.02], [s * 0.19, 0.9], [s * 0.18, 0.45]]);
const REMA = (t, f = 0) => { const u = 0.5 + 0.5 * Math.sin(t * 5 + f); return mezclar(ACERCA_DOS, ESTIRA_DOS, u); };
const ACERCA_DOS = [[[-0.27, 1.02], [-0.5, 0.8], [-0.3, 0.62]], [[0.27, 1.02], [0.5, 0.8], [0.3, 0.62]]];
const ESTIRA_DOS = [[[-0.27, 1.02], [-0.6, 0.9], [-0.75, 0.75]], [[0.27, 1.02], [0.6, 0.9], [0.75, 0.75]]];
const NADA = (t, f = 0) => { const u = 0.5 + 0.5 * Math.sin(t * 6 + f); return [mezclar([ARRIBA[0]], [POSES.abierto[0]], u)[0], mezclar([ARRIBA[1]], [POSES.abierto[1]], 1 - u)[0]]; };
const PALO = [[[-0.27, 1.02], [-0.5, 0.95], [-0.25, 1.25]], [[0.27, 1.02], [0.5, 0.95], [0.25, 1.25]]];
const LEE = [[[-0.27, 1.02], [-0.45, 0.85], [-0.22, 1.05]], [[0.27, 1.02], [0.45, 0.85], [0.22, 1.05]]];
const ABANICA = (t) => mezclar(POSES.quieto, POSES.saludo, 0.6 + 0.4 * Math.sin(t * 9));
/** Caminar hacia la cámara o alejándose (cambia y). */
const caminaY = (t, t0, t1, y0, y1, x) => { const u = lin(t, t0, t1), y = lerp(y0, y1, u), andando = u > 0 && u < 1, fase = Math.abs(y - y0) / 0.62;
  return andando ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };

// ---------- cámara ----------
const T_RIO3 = c[17] - 0.5;
k.shots([
  // 1: RIACHUELO. Las hojas del puente subiendo y el bote cruzando
  { t: 0, pos: [-9.4, 1.6, BANCO + 1.7], look: [-4.2, 14.0, 2.3], des: 0.3 },
  { t: 1.2, pos: [-8.8, 2.8, BANCO + 1.5], look: [-4.4, 14.0, 2.0], des: 0.3 },
  { t: cruT - 0.2, pos: [-9.6, 3.4, BANCO + 1.3], look: [BOTE_X, 13.0, 1.3], des: 0.4 },
  // 2: CAMINO. La columna caminando de madrugada
  { t: c[1], pos: [CX + 0.6, -7.5, 2.3], look: [CX, 8.0, 1.6], cut: true, des: 0.3 },
  { t: madT - 0.1, pos: [CX + 0.4, -5.0, 2.2], look: [CX + 0.2, 4.0, 1.6], glide: true, des: 0.35 },
  // 3: el capataz se ríe en el portón
  { t: c[2], pos: [CX - 3.4, -1.3, 2.15], look: [CX - 5.6, 5.0, 1.75], des: 0.45 },
  { t: pieT - 0.1, pos: [CX - 4.4, 1.0, 2.1], look: [CX - 6.0, 5.2, 1.8], des: 0.55 },
  // 4: frigoríficos de Berisso, fábricas de Avellaneda
  { t: c[3], pos: [CX + 3.4, -6.0, 2.6], look: [CX - 3.8, 10.0, 4.6], des: 0.3 },
  { t: fabT - 0.1, pos: [CX + 1.2, -4.0, 2.4], look: [CX + 1.5, 16.0, 3.6], des: 0.3 },
  // 5: de fábrica en fábrica, sacando a los compañeros
  { t: c[4], pos: [CX - 2.6, -2.8, 2.2], look: [CX - 5.4, 5.0, 1.6], des: 0.4 },
  { t: sacT - 0.15, pos: [CX - 3.2, -0.8, 2.1], look: [CX - 5.4, 4.6, 1.6], des: 0.5 },
  // 6: el motivo, en el diario
  { t: c[5], pos: [CX + 0.3, 0.2, 2.1], look: [CX + 1.2, 4.6, 1.6], des: 0.5 },
  { t: detT - 0.1, pos: [CX + 1.45, 0.0, 2.0], look: [CX + 1.45, 4.8, 1.6], des: 0.5 },
  // 7: el feriado sin pagar
  { t: c[6], pos: [CX - 2.6, -2.8, 2.0], look: [CX - 5.6, 2.4, 1.6], des: 0.45 },
  { t: ferT - 0.15, pos: [CX - 3.5, -1.4, 1.95], look: [CX - 6.0, 2.4, 1.65], des: 0.6 },
  // 8: la columna crece
  { t: c[7], pos: [CX + 3.2, -9.0, 3.2], look: [CX - 0.5, 8.0, 1.4], des: 0.3 },
  { t: creT + 0.2, pos: [CX + 2.4, -10.5, 3.0], look: [CX - 0.4, 6.0, 1.5], glide: true, des: 0.3 },
  // 9: RIACHUELO. El vigilante levanta el puente
  { t: c[8], pos: [3.6, -2.2, BANCO + 2.2], look: [6.2, 2.4, BANCO + 1.2], cut: true, des: 0.5 },
  { t: pue8T - 0.1, pos: [-4.0, -7.5, BANCO + 2.6], look: [0.5, 10.0, 3.6], des: 0.3 },
  // 10: bote, balsa, a nado
  { t: c[9], pos: [BOTE_X + 1.4, 2.0, BANCO + 1.4], look: [BOTE_X + 1.3, 10.5, 0.9], des: 0.4 },
  { t: balT - 0.15, pos: [BALSA_X + 1.6, 3.0, BANCO + 1.0], look: [BALSA_X, 10.5, 1.0], des: 0.45 },
  { t: nadoT - 0.15, pos: [NADO_X - 0.6, 3.4, BANCO + 0.5], look: [NADO_X, 10.5, 0.5], des: 0.55 },
  // 11: bajan los puentes y entran con la ropa de trabajo
  { t: c[10], pos: [-3.5, -8.5, BANCO + 2.8], look: [0.2, 6.0, 2.6], des: 0.3 },
  { t: ent10T - 0.1, pos: [2.2, 21.5, BANCO + 2.3], look: [0.0, 10.0, BANCO + 1.2], des: 0.35 },
  // 12: PLAZA de día, desbordada, calor
  { t: c[11], pos: [PX + 1.0, -9.0, 2.6], look: [PX, 14.0, 4.0], cut: true, des: 0.3 },
  { t: calT - 0.15, pos: [PX - 3.6, -1.6, 2.2], look: [PX - 3.6, 4.5, 1.8], des: 0.45 },
  // 13: entre cien mil y trescientas mil
  { t: c[12], pos: [PX + 6.0, -6.5, 3.4], look: [PX - 2.0, 14.0, 2.2], des: 0.3 },
  { t: cuenT - 0.6, pos: [PX + 4.0, -8.0, 3.6], look: [PX - 3.0, 14.0, 2.6], glide: true, des: 0.3 },
  // 14: los pies en la fuente
  { t: c[13], pos: [FU.x + 0.1, FU.y - 6.5, 2.3], look: [FU.x + 0.1, FU.y + 1.6, 1.0], des: 0.4 },
  { t: piesT - 0.1, pos: [FU.x + 0.1, FU.y - 5.0, 1.95], look: [FU.x + 0.1, FU.y + 1.7, 0.8], des: 0.5 },
  // 15: nadie se va; se hace de noche (el reloj)
  { t: c[14], pos: [PX - 1.0, -5.0, 2.4], look: [PX - 1.5, 8.0, 2.0], des: 0.35 },
  { t: nocT - 0.25, pos: [PX - 2.0, -3.0, 2.3], look: [PX - 9.0, 12.0, 5.5], des: 0.3 },
  // 16: el balcón
  { t: c[15], pos: [PX + 1.5, -7.0, 6.5], look: [PX, 22.0, 4.5], des: 0.3 },
  { t: balcT - 0.2, pos: [PX + 1.5, -4.0, 2.4], look: [PX + 0.5, 10.0, 3.4], des: 0.3 },
  // 17: CAMINO, diciembre: el aguinaldo
  { t: c[16], pos: [CX - 3.0, -2.6, 2.15], look: [CX - 4.1, 4.8, 1.7], cut: true, des: 0.4 },
  { t: aguT - 0.1, pos: [CX - 4.3, -0.4, 1.95], look: [CX - 4.3, 4.8, 1.6], des: 0.55 },
  // 18: RIACHUELO: la columna cruza el puente bajo
  { t: T_RIO3, pos: [0.0, -5.5, BANCO + 2.2], look: [0.0, 8.0, BANCO + 1.4], cut: true, des: 0.3 },
  { t: c[17] + 0.9, pos: [0.0, -3.8, BANCO + 2.1], look: [0.0, 6.0, BANCO + 1.3], glide: true, des: 0.35 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('¡LEVANTARON LOS PUENTES!', 2.5, c[1] - 0.05, 64);
grande('Plaza de Mayo · 17/10/1945', c[11] + 0.1, calT - 0.2, 58);
grande('Dic. 1945: aguinaldo', decT, T_RIO3 - 0.05, 64);
tag({ text: 'Capataz', en: () => CAP.punto(0, 1.95), off: [-150, -170], from: capT, to: pteT + 0.2 });
tag({ text: 'Berisso', en: [CX - 7.2, 12, 8.4], off: [0, -150], from: berT - 0.1, to: fabT - 0.15 });
tag({ text: 'Avellaneda', en: [CX + 2, 38.8, 6.8], off: [0, -150], from: aveT - 0.1, to: c[4] - 0.1 });
tag({ text: 'Vigilante', en: () => POL.punto(0, 1.95), off: [-150, -170], from: polT, to: pue8T - 0.15 });
tag({ text: '100.000 a 300.000', en: [PX - 2, 10, 3.5], off: [0, -280], from: c[12] + 0.2, to: c[13] - 0.1 });
tag({ text: '23:10', en: [BALCON.x, BALCON.y, BALCON.z + 2.6], off: [0, -110], from: onceT - 0.1, to: libT + 0.2 });
tag({ text: 'Salario mínimo', en: () => OBR.punto(0, 1.95), off: [-40, -240], from: salT - 0.1, to: T_RIO3 - 0.05 });

// ---------- sonidos ----------
sfx(0.05, 'roll', 0.35); sfx(cruT, 'splash', 0.45); sfx(iguT + 0.1, 'thud', 0.4);
sfx(rieT, 'tap', 0.3); sfx(pteT - 0.03, 'riser_to', 0.45); sfx(pteT, 'clang', 0.3);
sfx(compT, 'pop', 0.35); sfx(detT - 0.03, 'riser_to', 0.5); sfx(detT, 'thud', 0.4); sfx(ferT, 'tap', 0.45);
sfx(levaT - 0.03, 'riser_to', 0.7); sfx(levaT, 'clang', 0.5); sfx(levaT + 0.1, 'roll', 0.45);
sfx(boteT, 'splash', 0.4); sfx(nadoT, 'splash', 0.5); sfx(bajT + 0.2, 'roll', 0.4); sfx(bajT + 1.0, 'thud', 0.45);
sfx(piesT + 0.15, 'splash', 0.45); sfx(nocT, 'whoosh', 0.3);
sfx(balcT - 0.03, 'riser_to', 0.7); sfx(balcT, 'boom', 0.5);
sfx(aguT, 'pop', 0.45); sfx(freT - 0.03, 'riser_to', 0.5); sfx(freT, 'boom', 0.45);

// ============================== línea de tiempo ==============================
// ángulo de las hojas del puente (0 = bajas, 1 = arriba del todo, 68°)
function anguloPuente(t) {
  if (t < c[1]) return 0.55 + 0.45 * prog(t, 0, 1.4);
  if (t < c[8]) return 0;
  if (t < c[10]) return prog(t, levaT - 0.1, pue8T + 0.6);
  if (t < c[11]) return 1 - prog(t, bajT, bajT + 1.1);
  return 0;
}
// posición de una cara de "palito": un punto de la mano para llevar objetos
function rio(t, on) {
  gRio.visible = on;
  if (!on) { [...salpica, ...aros].forEach(m => { m.visible = false; }); pertiga.visible = false; return; }
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  ondas.forEach(m => { m.position.x = m.userData.x0 + ((t * m.userData.v) % 6) - 3; });
  const a = rad(68) * anguloPuente(t); hojaA.rotation.x = a; hojaB.rotation.x = -a;
  palanca.rotation.x = t >= c[8] && t < c[10] ? -rad(50) * prog(t, levaT - 0.3, levaT) : 0;
  const cruce = t < c[1] || (t >= c[9] && t < c[10]);
  // el bote: cruza de la costa de acá a la de enfrente
  const tb0 = t < c[1] ? -2.2 : c[9] - 1.2, tb1 = t < c[1] ? iguT - 0.15 : nadoT + 0.6, ub = clamp01((t - tb0) / (tb1 - tb0));
  const by = lerp(t < c[1] ? 7.6 : 5.6, 14.3, ub), bz = 0.03 * Math.sin(t * 2.2);
  BOTE.g.visible = cruce; BOTE.g.position.set(BOTE_X, by, bz); BOTE.g.rotation.z = 0.04 * Math.sin(t * 1.7);
  BOTE.remos.forEach((r, i) => { r.rotation.y = (i ? -1 : 1) * (0.25 + 0.2 * Math.sin(t * 5)); r.rotation.z = (i ? -1 : 1) * 0.5 * Math.sin(t * 5); });
  const llego = t < c[1] && t > iguT - 0.15;
  // la balsa y el que nada
  const ul = clamp01((t - (t < c[1] ? -3 : c[9] - 2.0)) / ((t < c[1] ? iguT + 1.2 : nadoT + 1.6) - (t < c[1] ? -3 : c[9] - 2.0)));
  balsa.visible = cruce; balsa.position.set(BALSA_X, lerp(6.0, 12.0, ul), 0.02 * Math.sin(t * 1.9)); balsa.rotation.z = 0.06 * Math.sin(t * 0.9);
  const un = clamp01((t - (t < c[1] ? -2 : c[9] - 1.6)) / 5.5), ny = lerp(t < c[1] ? 8.5 : 6.4, 11.5, un);
  // salpicaduras del que nada y de los remos
  salpica.forEach((m, i) => { const u = (t * 1.6 + i / salpica.length) % 1, nadador = i < 6; const x = nadador ? NADO_X + (i % 2 ? 0.35 : -0.35) : BOTE_X + (i % 2 ? 1.6 : -1.6), y = nadador ? ny + 0.1 : by - 0.2;
    ver(m, cruce, x + 0.2 * Math.sin(i * 3 + t), y, 0.1 + 0.5 * Math.sin(u * Math.PI), 0.14 + 0.1 * u, 0.14 + 0.1 * u, 0.85 * (1 - u)); });
  aros.forEach((m, i) => { const u = (t * 0.6 + i / aros.length) % 1; ver(m, cruce, (i < 3 ? NADO_X : BALSA_X), (i < 3 ? ny : balsa.position.y) - 0.2, 0.03, 0.6 + 1.6 * u, 0.25 + 0.6 * u, 0.7 * (1 - u)); m.material.rotation = 0; });
  pertiga.visible = cruce;

  if (t < c[1]) {                                     // gancho
    PRO.posar(vivo(llego ? { x: BOTE_X - 0.1, y: by + 0.4, alto: 0.4 + hop(t, iguT - 0.1, 0.35, 0.45), cara: 'feliz', brazos: ARRIBA } : { x: BOTE_X - 0.1, y: by + 0.4, alto: 0.13, piernas: SENTADA, cara: 'serio', brazos: REMA(t) }, t, 0));
    CH1.posar(vivo({ x: BOTE_X + 0.15, y: by - 0.75, alto: 0.13, piernas: SENTADA, cara: llego ? 'sonrisa' : 'serio', brazos: llego ? POSES.saludo : REMA(t, 1.5) }, t, 2));
    OBR.posar(vivo({ x: BALSA_X - 0.45, y: balsa.position.y + 0.1, alto: 0.15, cara: 'serio', brazos: PALO }, t, 1));
    MAM.posar(vivo({ x: BALSA_X + 0.55, y: balsa.position.y - 0.3, alto: 0.15, cara: 'sorpresa', brazos: mezclar(POSES.quieto, POSES.abierto, 0.6) }, t, 3));
    DE2.posar(vivo({ x: NADO_X, y: ny, alto: -1.42, cara: 'serio', brazos: NADA(t), ladeo: 8 * Math.sin(t * 6) }, t, 4));
    [CH2, DEL, OB2, AZU, CAP, POL, ...EXT].forEach(P => P.posar(oculto));
  } else if (t < c[9]) {                              // el vigilante levanta el puente; la gente frena en la costa
    const pm = mezclar(POSES.quieto, ACERCA, prog(t, levaT - 0.5, levaT - 0.2));
    POL.posar(vivo({ x: PAL.x - 0.7, y: PAL.y - 0.5, alto: BANCO, cara: 'serio', brazos: pm }, t, 6));
    const fila = [PRO, CH1, DEL, OBR, AZU, CH2, OB2, MAM, DE2];
    fila.forEach((P, i) => { const x = -2.6 + (i % 5) * 1.3, y = 1.4 + Math.floor(i / 5) * 1.2, frena = t > levaT;
      P.posar(vivo(frena ? { x, y, alto: BANCO + hop(t, levaT + 0.1 + i * 0.04, 0.18, 0.35), cara: 'sorpresa', brazos: i % 2 ? ARRIBA : TAPA }
        : { ...caminaY(t, c[8] - 0.8, levaT, y - 3, y, x), alto: BANCO, cara: 'serio' }, t, i)); });
    [CAP, ...EXT].forEach(P => P.posar(oculto));
  } else if (t < c[10]) {                             // cruzan como pueden
    PRO.posar(vivo({ x: BOTE_X - 0.3, y: by + 0.4, alto: 0.13, piernas: SENTADA, cara: 'serio', brazos: REMA(t) }, t, 0));
    CH1.posar(vivo({ x: BOTE_X + 0.4, y: by - 0.75, alto: 0.13, piernas: SENTADA, cara: 'serio', brazos: REMA(t, 1.5) }, t, 2));
    OBR.posar(vivo({ x: BALSA_X - 0.45, y: balsa.position.y + 0.1, alto: 0.15, cara: 'serio', brazos: PALO }, t, 1));
    MAM.posar(vivo({ x: BALSA_X + 0.55, y: balsa.position.y - 0.3, alto: 0.15, cara: 'canchero', brazos: mezclar(POSES.quieto, POSES.abierto, 0.6) }, t, 3));
    DE2.posar(vivo({ x: NADO_X, y: ny, alto: -1.42, cara: 'serio', brazos: NADA(t), ladeo: 8 * Math.sin(t * 6) }, t, 4));
    POL.posar(vivo({ x: PAL.x - 0.7, y: PAL.y - 0.5, alto: BANCO, cara: 'sorpresa', brazos: 'jarras' }, t, 6));
    [DEL, AZU, CH2, OB2].forEach((P, i) => P.posar(vivo({ x: -8.4 + i * 1.3, y: 2.2 + (i % 2) * 0.6, alto: BANCO, cara: 'sorpresa', brazos: i % 2 ? ARRIBA : POSES.saludo }, t, 7 + i)));
    [CAP, ...EXT].forEach(P => P.posar(oculto));
  } else if (t < c[11]) {                             // bajan los puentes: la columna cruza, con la ropa de trabajo
    const lista = [PRO, DEL, CH1, OBR, AZU, CH2, OB2, MAM, DE2, ...EXT.slice(0, 6)];
    const t0 = bajT + 0.9;
    lista.forEach((P, i) => { const x = -2.0 + (i % 3) * 2.0 + (Math.floor(i / 3) % 2) * 0.5, fila = Math.floor(i / 3), y0 = 3.0 - fila * 1.1, ta = t0 + fila * 0.1;
      const y = lerp(y0, y0 + 9, lin(t, ta, ta + 4.5)), sobre = y > 3.9 && y < 16.1;
      P.posar(vivo(t < ta ? { x, y: y0, alto: BANCO + 0.06, cara: t > bajT + 0.3 ? 'sonrisa' : 'serio', brazos: t > bajT + 0.3 && i % 4 === 0 ? POSES.saludo : 'quieto' }
        : { ...caminaY(t, ta, ta + 4.5, y0, y0 + 9, x), alto: (sobre ? BANCO + 0.18 : BANCO + 0.06), cara: 'feliz' }, t, i)); });
    POL.posar(vivo({ x: PAL.x - 0.7, y: PAL.y - 0.5, alto: BANCO, cara: 'triste', brazos: 'quieto' }, t, 6));
    [CAP, ...EXT.slice(6)].forEach(P => P.posar(oculto));
  } else {                                            // remate: la columna cruza el puente bajo, hacia la cámara
    const lista = [PRO, OBR, CH1, DEL, AZU, CH2, OB2, MAM, DE2, ...EXT.slice(0, 9)];
    lista.forEach((P, i) => { const x = [0, -1.5, 1.5][i % 3] + (Math.floor(i / 3) % 2) * 0.35, fila = Math.floor(i / 3), y0 = 12.0 + fila * 1.8, yfin = 2.2 + fila * 1.8;
      const ta = T_RIO3 - 0.6, tb = c[17] + 0.05, yy = lerp(y0, yfin, clamp01((t - ta) / (tb - ta))), sobre = yy > 3.9 && yy < 16.1, anda = t < tb;
      const tf = i === 0 ? c[17] + 0.1 : c[17] + 0.35 + (i % 4) * 0.12, fiesta = t > tf;
      P.posar(vivo(anda ? { ...caminaY(t, ta, tb, y0, yfin, x), alto: sobre ? BANCO + 0.18 : BANCO + 0.06, cara: 'feliz' }
        : { x, y: yfin, alto: (sobre ? BANCO + 0.18 : BANCO + 0.06) + (fiesta ? hop(t, tf, 0.3, 0.5) + 0.04 * Math.abs(Math.sin((t - tf) * 7)) : 0), cara: fiesta ? 'feliz' : 'sonrisa', brazos: fiesta ? (i % 3 === 1 ? POSES.saludo : ARRIBA) : 'quieto' }, t, i)); });
    [CAP, POL, ...EXT.slice(9)].forEach(P => P.posar(oculto));
  }
}

function caminoCalle(t, on) {
  gCam.visible = on;
  if (!on) { cruzAlm.visible = false; monedas.forEach(m => { m.visible = false; }); diario.visible = sobre.visible = sobreAgu.visible = false; return; }
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  diario.visible = sobre.visible = sobreAgu.visible = false; monedas.forEach(m => { m.visible = false; });
  ver(cruzAlm, t > ferT && t < c[7], ALM.x + 0.08, ALM.y - 0.02, ALM.z - 0.05, 0.9 * popIn(t, ferT, c[7], 0.22));
  if (t >= c[16]) {                                  // diciembre: el aguinaldo
    const da = t > decT - 0.2;
    CAP.posar(vivo({ x: CX - 5.6, y: 5.2, cara: t > aguT ? 'triste' : 'serio', brazos: da ? mezclar(POSES.quieto, ACERCA, prog(t, decT - 0.2, decT + 0.2)) : 'jarras' }, t, 9));
    PRO.posar(vivo({ x: CX - 4.0, y: 4.8, cara: t > aguT ? 'feliz' : 'normal', brazos: t > aguT - 0.2 ? [ARRIBA[0], POSES.jarras[1]] : 'quieto', alto: hop(t, aguT + 0.15, 0.2) }, t, 0));
    CAP.raiz.updateMatrixWorld(true); PRO.raiz.updateMatrixWorld(true);
    const hc = manoMundo(CAP, ACERCA), u = clamp01((t - aguT + 0.4) / 0.5);
    const hp = manoMundo(PRO, [null, ARRIBA[0]]); hp.x -= 0.15;                                    // la mano izquierda, del lado del capataz
    sobreAgu.visible = da; sobreAgu.position.set(lerp(hc.x, hp.x, u), lerp(hc.y, hp.y, u) - 0.06, lerp(hc.z, hp.z + 0.15, u) + 0.25 * Math.sin(Math.PI * u)); sobreAgu.rotation.y = u > 0.99 ? 0.15 * Math.sin(t * 4) : 0;
    OBR.posar(vivo({ x: CX - 3.0, y: 4.5, cara: t > salT ? 'feliz' : 'sonrisa', brazos: t > salT ? ARRIBA : 'jarras', alto: hop(t, salT, 0.16) }, t, 1));
    monedas.forEach((m, i) => { const uu = (t - aguT - 0.1 - i * 0.05) / 0.7; ver(m, uu > 0 && uu < 1, hp.x + (i - 3.5) * 0.12, hp.y - 0.1, hp.z + 0.4 + 0.6 * uu, 0.12 * (1 - uu) + 0.04, 0.12 * (1 - uu) + 0.04, 0.9); });
    [CH1, CH2, DEL, DE2, MAM, OB2, AZU, POL, ...EXT].forEach(P => P.posar(oculto));
    return;
  }
  // madrugada: la columna viene por la calle hacia la cámara
  const col1 = [PRO, CH1, DEL, CH2, AZU, MAM];
  if (t < c[2]) {
    col1.forEach((P, i) => { const x = CX - 1.4 + (i % 3) * 1.4, y0 = 12 + Math.floor(i / 3) * 1.6;
      P.posar(vivo({ ...caminaY(t, c[1] - 0.3, c[2] + 0.6, y0, y0 - 8.5, x), cara: 'serio' }, t, i)); });
    [OBR, OB2, DE2, CAP, POL, ...EXT].forEach(P => P.posar(oculto));
    return;
  }
  if (t < c[3]) {                                     // el capataz en el portón, se ríe
    const rie = t > rieT - 0.1;
    CAP.posar(vivo({ x: CX - 5.7, y: 5.4, cara: rie ? 'feliz' : 'canchero', brazos: t > pieT ? POSES.senala : 'jarras', alto: rie ? 0.06 * Math.abs(Math.sin(t * 13)) : 0, ladeo: rie ? 6 * Math.sin(t * 13) : 0 }, rie ? t * 0.3 : t, 9));
    PRO.posar(vivo({ x: CX - 3.9, y: 4.6, cara: t > pteT ? 'canchero' : 'serio', brazos: t > pteT ? 'jarras' : 'quieto' }, t, 0));
    CH1.posar(vivo({ x: CX - 2.5, y: 5.6, cara: 'serio' }, t, 2));
    [DEL, CH2, AZU, MAM].forEach((P, i) => P.posar(vivo({ x: CX - 1.2 + i * 1.1, y: 6.8 + (i % 2) * 0.7, cara: 'serio' }, t, 3 + i)));
    [OBR, OB2, DE2, POL, ...EXT].forEach(P => P.posar(oculto));
    return;
  }
  if (t < c[4]) {                                     // vista general: la columna frente al frigorífico
    [PRO, CH1, DEL, CH2, AZU, MAM].forEach((P, i) => P.posar(vivo({ ...caminaY(t, c[3] - 0.2, c[4] + 0.5, 9 + Math.floor(i / 3) * 1.6, 5 + Math.floor(i / 3) * 1.6, CX - 1.6 + (i % 3) * 1.6), cara: 'serio' }, t, i)));
    CAP.posar(vivo({ x: CX - 5.7, y: 5.4, cara: 'serio', brazos: 'jarras' }, t, 9));
    [OBR, OB2, DE2, POL, ...EXT].forEach(P => P.posar(oculto));
    return;
  }
  if (t < c[5]) {                                     // de fábrica en fábrica: llaman a los de adentro, salen
    PRO.posar(vivo({ x: CX - 4.6, y: 3.4, cara: 'feliz', brazos: mezclar(SENALA_IZQ, POSES.saludo, 0.5 + 0.5 * Math.sin(t * 5)) }, t, 0));
    CH1.posar(vivo({ x: CX - 3.9, y: 3.8, cara: 'sonrisa', brazos: POSES.saludo }, t, 2));
    const sale = (P, t0, f, xf, yf) => { if (t < t0) return P.posar(oculto); const u = lin(t, t0, t0 + 1.1);
      P.posar(vivo({ ...camina(t, t0, t0 + 1.1, CX - 6.9, xf, lerp(PORTON.y, yf, u)), cara: 'feliz', brazos: u >= 1 ? ARRIBA : undefined }, t, f)); };
    sale(OBR, entT, 1, CX - 5.6, 4.6); sale(DE2, fab4T, 4, CX - 5.0, 6.0); sale(OB2, sacT, 5, CX - 4.3, 5.4);
    CAP.posar(vivo({ x: CX - 6.5, y: 7.6, cara: 'enojado', brazos: 'jarras' }, t, 9));
    [DEL, CH2, AZU, MAM, POL, ...EXT].forEach(P => P.posar(oculto));
    return;
  }
  if (t < c[6]) {                                     // el diario
    const lee = LEE; DEL.posar(vivo({ x: CX + 1.45, y: 4.6, cara: t > detT ? 'sorpresa' : 'serio', brazos: lee, alto: hop(t, detT, 0.12) }, t, 3));
    DEL.raiz.updateMatrixWorld(true); const hd = manoMundo(DEL, lee); diario.visible = true; diario.position.set(CX + 1.45, hd.y - 0.12, hd.z + 0.05); diario.rotation.z = 0.04 * Math.sin(t * 2);
    AZU.posar(vivo({ x: CX + 0.15, y: 5.4, cara: t > detT ? 'triste' : 'normal', ladeo: 10 }, t, 8));
    MAM.posar(vivo({ x: CX + 2.75, y: 5.5, cara: t > detT ? 'sorpresa' : 'normal', ladeo: -10 }, t, 6));
    [PRO, CH1, CH2, OBR, OB2, DE2, CAP, POL, ...EXT].forEach(P => P.posar(oculto));
    return;
  }
  if (t < c[7]) {                                     // el sobre del feriado, y el almanaque
    PRO.posar(vivo({ x: CX - 5.0, y: 2.7, cara: t > pagT ? 'enojado' : 'normal', brazos: ACERCA, ladeo: -6 }, t, 0));
    PRO.raiz.updateMatrixWorld(true); const hs = manoMundo(PRO, ACERCA); sobre.visible = true; sobre.position.set(hs.x, hs.y - 0.1, hs.z + 0.08); sobre.rotation.y = 0.2 * Math.sin(t * 3);
    OBR.posar(vivo({ x: CX - 4.1, y: 3.5, cara: t > pagT ? 'triste' : 'normal', brazos: t > ferT ? ENCOGE : 'quieto' }, t, 1));
    [CH1, CH2, DEL, DE2, MAM, OB2, AZU, CAP, POL, ...EXT].forEach(P => P.posar(oculto));
    return;
  }
  // la columna crece por el camino
  const crece = [PRO, OBR, CH1, DEL, AZU, CH2, OB2, MAM, DE2, ...EXT.slice(0, 9)];
  crece.forEach((P, i) => { const fila = Math.floor(i / 3), x = CX - 1.8 + (i % 3) * 1.8 + (fila % 2) * 0.4, y0 = 6 + fila * 1.7, t0 = c[7] - 0.2 + (i > 8 ? (i - 8) * 0.18 : 0);
    if (i > 8 && t < t0) return P.posar(oculto);
    P.posar(vivo({ ...caminaY(t, c[7] - 0.4, c[8] + 0.2, y0 + 2.5, y0 - 3.0, x), cara: i > 8 ? 'feliz' : 'serio', alto: i > 8 ? hop(t, t0, 0.2) : undefined }, t, i)); });
  [CAP, POL, ...EXT.slice(9)].forEach(P => P.posar(oculto));
}

function plaza(t, on) {
  gPla.visible = on;
  const nocheK = on && t >= c[14] ? prog(t, espT, nocT + 0.3) : 0;
  noche.style.opacity = (0.78 * nocheK).toFixed(3);
  if (!on) { [...chorros.map(x => x.m), ...arosFuente, solDibujo, ...gotas, luzBalcon, ...farolesNoche].forEach(m => { m.visible = false; }); zapatos.forEach(z => { z.visible = false; }); return; }
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  // el reloj del Cabildo: corre de la tarde a las once
  const horas = t < c[14] ? 16 + 0.05 * (t - c[11]) : t < c[15] ? lerp(17, 23, prog(t, c[14], onceT)) : 23 + 10 / 60 + (t - onceT) / 60;
  minutera.rotation.y = (horas % 1) * 2 * Math.PI; horaria.rotation.y = (horas % 12) / 12 * 2 * Math.PI;
  const balcon = t > balcT - 0.3;
  ventanasLuz.forEach((m, i) => { m.material.emissiveIntensity = nocheK * (i === 0 ? (balcon ? 3.5 : 1.0) : 1.6); });
  ver(luzBalcon, balcon, BALCON.x, BALCON.y - 0.4, BALCON.z + 1.3, 3.6 * popIn(t, balcT - 0.3, END + 9, 0.35), 3.0, 0.75);
  farolesNoche.forEach((m, i) => ver(m, nocheK > 0.3, PX - 12.5 + i * 5, 21.6, 3.2, 1.3, 1.3, 0.8 * nocheK));
  // la fuente
  chorros.forEach((g, i) => { const u = (t * 1.2 + g.f) % 1, r = 0.1 + 0.55 * u; ver(g.m, true, FU.x + r * Math.cos(g.a), FU.y + r * Math.sin(g.a), 1.6 + 0.5 * Math.sin(u * Math.PI) - 0.35 * u, 0.12 + 0.08 * u, 0.12 + 0.08 * u, 0.8 * (1 - u)); });
  const enFuente = t >= c[13] && t < c[14];
  arosFuente.forEach((m, i) => { const u = (t * 0.7 + i / 6) % 1, dx = SENTADOS[i % 3][1]; ver(m, enFuente && t > piesT, FU.x + dx, FU.y + Math.sqrt(1.95 * 1.95 - dx * dx) - 0.1, 0.46, 0.45 + 0.9 * u, 0.18 + 0.35 * u, 0.75 * (1 - u)); });
  zapatos.forEach(z => { z.visible = t >= c[13] && t > zapT + 0.2; });
  // calor: el sol de dibujo y las gotas de sudor
  const calor = t >= c[11] && t < c[12];
  ver(solDibujo, calor && t > calT - 0.4, PX - 2.6, 6.5, 4.0, 0.9 * popIn(t, calT - 0.4, c[12], 0.25)); solDibujo.material.rotation = t * 0.8;

  // la multitud: extras repartidos por la plaza (de noche, más juntos y mirando al balcón)
  EXT.forEach((P, i) => { const fila = Math.floor(i / 6), x = PX - 7.5 + (i % 6) * 3.0 + (fila % 2) * 1.4, y = 9.0 + fila * 2.6;
    const fiesta = balcon && t > balcT - 0.1 + (i % 5) * 0.08;
    P.posar(vivo({ x, y, cara: fiesta ? 'feliz' : t >= c[14] ? 'serio' : 'sonrisa', brazos: fiesta ? (i % 2 ? ARRIBA : POSES.saludo) : calor && i % 3 === 0 ? ABANICA(t + i) : 'quieto', alto: fiesta ? hop(t, balcT + (i % 5) * 0.08, 0.2) : 0 }, t, 10 + i)); });
  if (t < c[13]) {                                    // de día: los nuestros adelante
    const pos = [[PX - 4.6, 3.6], [PX - 3.5, 4.4], [PX - 2.4, 3.4], [PX - 5.4, 5.2], [PX - 1.4, 5.6], [PX - 0.4, 4.0], [PX - 4.2, 6.8], [PX - 2.8, 7.2], [PX - 0.6, 7.4]];
    OBREROS.forEach((P, i) => { const [x, y] = pos[i];
      P.posar(vivo(t < c[11] + 1.2 ? { ...caminaY(t, c[11] - 0.6, c[11] + 1.2, y - 2.5, y, x), cara: 'feliz' }
        : { x, y, cara: calor ? (i === 0 ? 'neutro' : 'sonrisa') : 'feliz', brazos: calor && (i === 0 || i === 3) ? ABANICA(t + i) : i === 2 && !calor ? POSES.saludo : 'quieto', sinSombrero: calor && i === 3 }, t, i)); });
    gotas.forEach((m, i) => { const u = (t * 1.3 + i / 4) % 1, h = PRO.punto(0, 0); ver(m, calor, PX - 4.6 + (i % 2 ? 0.28 : -0.28), 3.5, 2.05 - 0.5 * u, 0.07, 0.1, 0.9 * (1 - u)); });
  } else if (t < c[14]) {                             // los pies en la fuente
    gotas.forEach(m => { m.visible = false; });
    const SUBIDAS = [-1, 1].map(s => [[s * 0.14, 1.02], [s * 0.32, 1.0], [s * 0.2, 0.98]]);
    SENTADOS.forEach(([P, dx], i) => { const baja = prog(t, piesT - 0.35 + i * 0.12, piesT + 0.05 + i * 0.12);
      P.posar(vivo({ x: FU.x + dx, y: FU.y + Math.sqrt(1.95 * 1.95 - dx * dx), alto: -0.32, piernas: mezclar(SUBIDAS, SENTADA, baja), cara: t > piesT + 0.2 ? 'feliz' : 'neutro', brazos: t > fueT ? mezclar(POSES.quieto, POSES.abierto, 0.7) : 'quieto', ladeo: t > fueT ? 8 : 0 }, t * 0.7, i)); });
    [CH1, CH2, DE2, MAM, OB2, AZU].forEach((P, i) => { const x = FU.x - 3.8 + (i % 3) * 1.1 + (i > 2 ? 5.6 : 0), y = FU.y + 2.6 + (i % 2) * 0.8; P.posar(vivo({ x, y, cara: 'sonrisa', brazos: i % 3 === 0 ? ABANICA(t + i) : 'quieto' }, t, 3 + i)); });
  } else {                                            // de noche: esperan; el balcón
    gotas.forEach(m => { m.visible = false; });
    const pos = [[PX - 0.6, 4.0], [PX + 0.8, 4.6], [PX - 2.0, 4.8], [PX + 2.2, 4.0], [PX - 3.4, 4.2], [PX + 3.6, 4.8], [PX - 1.2, 6.2], [PX + 1.6, 6.4], [PX - 4.4, 6.0]];
    OBREROS.forEach((P, i) => { const [x, y] = pos[i], fiesta = balcon && t > balcT - 0.15 + (i % 4) * 0.07;
      P.posar(vivo({ x, y, cara: fiesta ? 'feliz' : t > nocT ? 'neutro' : 'serio', brazos: fiesta ? (i % 3 === 2 ? POSES.saludo : ARRIBA) : i === 0 && t < nocT ? 'jarras' : 'quieto', alto: fiesta ? hop(t, balcT + (i % 4) * 0.07, 0.26) : 0 }, t, i)); });
  }
  [CAP, POL].forEach(P => P.posar(oculto));
}

k.run(t => {
  const x = camera.position.x;
  const enR = Math.abs(x) < 30, enC = Math.abs(x - CX) < 30, enP = Math.abs(x - PX) < 30;
  if (!enR && !enC && !enP) TODOS.forEach(P => P.posar(oculto));
  rio(t, enR); caminoCalle(t, enC); plaza(t, enP);
  if (enR) pertiga.position.set(BALSA_X - 1.1, balsa.position.y + 0.35, 1.4), pertiga.rotation.set(rad(-20), rad(-12), 0);
});
