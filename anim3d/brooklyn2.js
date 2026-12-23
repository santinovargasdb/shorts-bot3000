// "Cavaban bajo el río y salir RÁPIDO los doblaba… la salvación era subir despacio" (historia, @lavozdelaburo, lote lvdl-1b,
// rehecho de 'brooklyn'). Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo,
// z arriba. Época 1871-1872: faroles y llamas de gas, madera, hierro remachado; nada eléctrico ni de plástico.
// Decorados, lado a lado en x:
//   CAJÓN (0): la cámara de trabajo bajo el lecho del río: techo de vigas, barro, la escalera que sube al tubo de la esclusa,
//              el pozo de agua, el manómetro y la pizarra de profundidad (18 m -> 21 m -> 23,9 m).
//   MUELLE (60): arriba, sobre el cajón: la boca de la esclusa con su puerta, la base de piedra de la torre y las grúas de madera.
//   CUARTO (120): el cuarto del ingeniero jefe: la cama, el catalejo en la ventana con la torre a lo lejos; la esposa con las órdenes.
//   ESCLUSA (180): la cámara de hierro donde se baja la presión: banco, válvula, manómetro que baja de a poco, el médico.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, relleno, hop, vivo, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';

const k = await montar('brooklyn2');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, texto, personaje, en } = L;
const azar = rng(52), entre = (a, b) => a + (b - a) * azar(), de = l => l[Math.floor(azar() * l.length)];
const XC = 0, XM = 60, XR = 120, XE = 180;

// ---------- tiempos ----------
const dolorT = at('dolor'), rapidoT = at('rapido', c[0]);
const medicoT = at('sabe', c[1]);
const rieT = at('rie', c[2]), tortT = at('tortugas', c[2]), voyT = at('voy', c[2]);
const puenteT = at('puente', c[3]), cajaT = at('caja', c[3]), lechoT = at('lecho', c[3]);
const aireT = at('aire', c[4]), aguaT = at('agua', c[4]);
const hondoT = at('hondo', c[5]), aprietaT = at('aprieta', c[5]);
const doblanT = at('doblan', c[6]), rodillasT = at('rodillas', c[6]), mareosT = at('mareos', c[6]), piernasT = at('piernas', c[6]);
const ingT = at('ingeniero', c[7]), volverT = at('vuelve', c[7]);
const ventanaT = at('ventana', c[8]), esposaT = at('esposa', c[8]), ordenesT = at('ordenes', c[8]);
const cientoT = at('ciento', c[9]), tresT = at('tres', c[9]);
const raroT = at('raro', c[10]), esperenT = at('esperar', c[10]), pocoT = at('poco', c[10]);
const veintiT = at('veinticuatro', c[11]), frenaT = at('frena', c[11]);
const reiaT = at('reia', c[12]), sentadoT = at('sentado', c[12]);
const porqueT = at('entiende', c[13]), gasT = at('gas', c[13]);
const sodaT = at('soda', c[14]), golpeT = at('golpe', c[14]), burbT = at('burbujas', c[14]);
const etapasT = at('etapas', c[15]);
const despacioT = at('despacio', c[16]);

// ---------- materiales ----------
const [tablas, tablasOsc, revoque, adoquin, barro] = await Promise.all([
  L.pbr('brown_planks_05', 0.5), L.pbr('brown_planks_05', 0.45, [0.52, 0.42, 0.34]), L.pbr('beige_wall_001', 0.35, [1.55, 1.42, 1.15]),
  L.pbr('cobblestone_01', 0.6, [1.1, 1.05, 1.0]), L.pbr('asphalt_02', 0.35, [1.25, 0.95, 0.68])]);
const madera = toon([0.45, 0.27, 0.13], 0.7), maderaC = toon([0.66, 0.46, 0.26], 0.75), viga = toon([0.33, 0.2, 0.1], 0.7);
const negro = toon([0.06, 0.06, 0.07], 0.7), hierro = toon([0.16, 0.17, 0.18], 0.7), hierroV = toon([0.30, 0.35, 0.33], 0.75);
const bronce = toon([0.95, 0.72, 0.22], 0.75), crema = toon([0.96, 0.92, 0.80], 0.85), piedra = toon([0.62, 0.60, 0.56], 0.72);
const piedraC = toon([0.74, 0.71, 0.66], 0.75), agua = liso([0.10, 0.24, 0.30], 0.15, [0.15, 0.35, 0.45], 0.15);
const aguaRio = toon([0.18, 0.38, 0.48], 0.8), pizarra = toon([0.10, 0.14, 0.12], 0.8), sabana = toon([0.95, 0.94, 0.90], 0.85);
const manta = toon([0.55, 0.16, 0.14], 0.7), rojoT = toon([0.75, 0.14, 0.1], 0.7), vidrioV = liso([0.25, 0.55, 0.35], 0.1, [0.2, 0.5, 0.3], 0.25);
const techoM = plano([0.86, 0.84, 0.78], false);
await L.cargarPiezas();
const R = await relleno(L, ['taller', 'casa'], 17);
const I = kitInterior(L, R);
const { bolaTex, llamaTex, figura, ver, llamaEn, manoMundo } = efectos(L);

/** Pared del fondo (cara en y = F) con huecos [[x0, x1, z0, z1]] ordenados de izquierda a derecha. */
function paredFondo(X, an, F, alto, mat, huecos) {
  let x = X - an / 2;
  for (const [x0, x1, z0, z1] of huecos) {
    caja([x0 - x, 0.3, alto], [(x + x0) / 2, F + 0.15, alto / 2], mat);
    caja([x1 - x0, 0.3, alto - z1], [(x0 + x1) / 2, F + 0.15, (alto + z1) / 2], mat);
    if (z0 > 0) caja([x1 - x0, 0.3, z0], [(x0 + x1) / 2, F + 0.15, z0 / 2], mat);
    x = x1;
  }
  caja([X + an / 2 - x, 0.3, alto], [(x + X + an / 2) / 2, F + 0.15, alto / 2], mat);
}
function costadosTecho(X, an, F, alto, mat, techo = techoM, y0 = -3) {
  for (const s of [-1, 1]) caja([0.3, F - y0, alto], [X + s * (an / 2 + 0.15), (F + y0) / 2, alto / 2], mat);
  caja([an + 0.6, F - y0, 0.2], [X, (F + y0) / 2, alto + 0.1], techo);
}
/** Cartel con el texto ajustado al ancho. */
function cartel(x, y, z, w, h, txt, fondo, color, alto = 0.2, familia) {
  caja([w, 0.04, h], [x, y, z], fondo); const t = texto(txt, alto, color, { ancho: w - 0.14, familia }); t.position.set(x, y - 0.03, z); return t;
}
/** Manómetro redondo que mira a -y: esfera crema, números y aguja. Devuelve la aguja (rotation.y). */
function manometro(x, y, z, r, marcas, padre) {
  const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g);
  const cara = new THREE.Mesh(new THREE.CircleGeometry(r, 32), plano([0.97, 0.94, 0.84])); cara.rotation.x = Math.PI / 2; cara.position.y = -0.03; g.add(cara);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.12, 8, 32), bronce); aro.rotation.x = Math.PI / 2; aro.position.y = -0.03; g.add(aro);
  caja([r * 2.1, 0.08, r * 2.1], [0, 0.03, 0], hierro, [0, 0, 0], g);
  marcas.forEach((m, i) => { const a = rad(-120 + 240 * i / (marcas.length - 1)); const t = texto(m, r * 0.2, '#2a1c14', { padre: g, ancho: r * 0.5 });
    t.position.set(Math.sin(a) * r * 0.7, -0.05, Math.cos(a) * r * 0.7); caja([r * 0.04, 0.01, r * 0.14], [Math.sin(a) * r * 0.9, -0.045, Math.cos(a) * r * 0.9], negro, [0, -a, 0], g); });
  const zona = new THREE.Mesh(new THREE.RingGeometry(r * 0.78, r * 0.86, 20, 1, rad(-30) + Math.PI / 2 - rad(120), rad(60)), plano([0.8, 0.15, 0.1]));
  zona.rotation.x = Math.PI / 2; zona.rotation.y = 0; zona.position.y = -0.04; g.add(zona);
  const ag = new THREE.Group(); ag.position.y = -0.07; g.add(ag); caja([r * 0.07, 0.01, r * 0.8], [0, 0, r * 0.4], toon([0.75, 0.1, 0.08], 0.8), [0, 0, 0], ag);
  cil(r * 0.09, 0.03, [0, -0.01, 0], negro, 10, ag).rotation.x = Math.PI / 2;
  return ag;
}
const agujaEn = (ag, u) => { ag.rotation.y = rad(-120 + 240 * clamp01(u)); };
/** Farol de gas (poste de hierro y farol de vidrio con llama). */
function farol(x, y, z = 0) { cil(0.06, 3.6, [x, y, z + 1.8], negro, 10); caja([0.34, 0.34, 0.5], [x, y, z + 3.85], liso([0.9, 0.8, 0.5], 0.3, [1.0, 0.8, 0.45], 1.2)); caja([0.42, 0.42, 0.06], [x, y, z + 4.12], negro); cil(0.12, 0.12, [x, y, z + 4.2], negro, 10); }
/** Pico o pala (grupo con el mango en z): se pega a la mano de un personaje. */
function herramienta(tipo, padre) {
  const g = new THREE.Group(); padre.add(g);
  cil(0.022, 1.0, [0, 0, 0], maderaC, 8, g);
  if (tipo === 'pico') { const c1 = caja([0.62, 0.05, 0.06], [0, 0, 0.5], hierro, [0, 0, 0], g); c1.rotation.y = 0; caja([0.08, 0.07, 0.1], [0, 0, 0.5], hierro, [0, 0, 0], g); }
  else caja([0.26, 0.03, 0.32], [0, 0, -0.62], hierro, [0, 0, 0], g);
  return g;
}

// ============================== CAJÓN (0) ==============================
const gC = en(new THREE.Group()); mundo.add(gC);
const F = 5.5, AN = 8, ALTO = 3.8;
const LX = XC + 1.3, LY = F - 0.75;                                   // escalera al tubo de la esclusa
caja([AN + 0.6, 9, 0.2], [XC, 1.25, -0.1], barro);
paredFondo(XC, AN, F, ALTO, tablasOsc, []);
costadosTecho(XC, AN, F, ALTO, tablasOsc, tablasOsc);
for (let y = -2.4; y < F; y += 1.15) caja([AN, 0.32, 0.36], [XC, y, ALTO - 0.18], viga);                // vigas del techo
for (const x of [-3.0, -0.2, 2.8]) caja([0.3, 0.3, ALTO], [XC + x, F - 0.2, ALTO / 2], viga);              // puntales contra el fondo
for (const x of [-3.9, 3.9]) caja([0.6, 9, 1.2], [XC + x, 1.25, 0.4], viga, [0, x < 0 ? rad(-25) : rad(25), 0]); // filo inclinado del cajón
// el tubo de la esclusa: cilindro de hierro que baja del techo, con remaches, y la escalera
cil(0.6, 1.6, [LX, LY + 0.35, ALTO - 0.6], hierro, 24);
for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; cil(0.03, 0.04, [LX + Math.cos(a) * 0.61, LY + 0.35 + Math.sin(a) * 0.61, ALTO - 1.35], bronce, 6); }
for (const s of [-1, 1]) caja([0.06, 0.06, ALTO], [LX + s * 0.27, LY - 0.3, ALTO / 2], maderaC);
for (let z = 0.3; z < ALTO; z += 0.36) caja([0.54, 0.05, 0.05], [LX, LY - 0.3, z], maderaC);
cartel(LX + 1.05, F - 0.05, 2.75, 0.95, 0.32, 'SALIDA', crema, '#2a1c14', 0.15);
// el caño del aire (baja del techo y sopla abajo)
cil(0.09, 2.2, [XC - 3.1, F - 0.5, ALTO - 1.1], negro, 10);
const bocaAire = new THREE.Vector3(XC - 3.1, F - 0.5, ALTO - 2.25);
// el pozo de agua (a la izquierda, adelante): el agua se queda abajo por el aire a presión
const POZO = new THREE.Vector3(XC - 2.2, 2.4, 0);
caja([1.6, 1.3, 0.1], [POZO.x, POZO.y, 0.02], agua); for (const s of [-1, 1]) { caja([1.7, 0.08, 0.22], [POZO.x, POZO.y + s * 0.68, 0.08], viga); caja([0.08, 1.4, 0.22], [POZO.x + s * 0.83, POZO.y, 0.08], viga); }
// el manómetro en un poste (derecha) y la pizarra de profundidad en la pared
caja([0.14, 0.14, 2.3], [XC + 2.95, 4.2, 1.15], viga);
const agujaC = manometro(XC + 2.95, 4.1, 2.25, 0.34, ['0', '1', '2', '3'], gC);
cartel(XC + 2.95, 4.06, 1.75, 0.7, 0.18, 'PRESIÓN', crema, '#2a1c14', 0.1);
caja([1.3, 0.05, 0.9], [XC - 1.05, F - 0.05, 2.2], pizarra); caja([1.4, 0.04, 1.0], [XC - 1.05, F - 0.02, 2.2], madera);
const tPrf = texto('PROFUNDIDAD', 0.1, '#f2eee0', { familia: 'mano', ancho: 1.1, padre: gC }); tPrf.position.set(XC - 1.05, F - 0.09, 2.5);
const PROF = ['18 m', '21 m', '23,9 m'].map(s => { const t = texto(s, 0.28, '#f2eee0', { familia: 'mano', ancho: 1.1, padre: gC }); t.position.set(XC - 1.05, F - 0.09, 2.15); return t; });
const tAlto = texto('NO SE CAVA MÁS', 0.11, '#ff8a6a', { familia: 'mano', ancho: 1.15, padre: gC }); tAlto.position.set(XC - 1.05, F - 0.09, 1.88);
// faroles de gas en la pared (llamas de dibujo)
const MECHEROS = [[-2.0, 2.85], [0.55, 2.85], [2.2, 2.85]].map(([x, z]) => { caja([0.06, 0.3, 0.06], [XC + x, F - 0.15, z - 0.05], negro); cil(0.03, 0.12, [XC + x, F - 0.3, z], bronce, 8);
  return { m: figura(llamaTex, [1, 1, 1], gC), x: XC + x, z: z + 0.06, f: x * 3 }; });
for (const [x, z] of [[-2.0, 2.85], [0.55, 2.85], [2.2, 2.85]]) { const l = new THREE.PointLight(0xffb060, 9, 0, 2); l.position.set(XC + x, F - 0.8, z); gC.add(l); }
I.luces(gC, XC, 0.5, 3.3, 7, F);
// rocas, baldes, barriles, herramientas apoyadas
const ROCA = [[-3.2, 4.4, 0.45], [3.3, 2.9, 0.38], [-0.3, 4.6, 0.3], [2.1, 4.9, 0.25], [-3.4, 1.0, 0.3]];
for (const [x, y, r] of ROCA) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), piedra); m.position.set(XC + x, y, r * 0.6); m.scale.set(1.2, 1, 0.75); m.castShadow = true; gC.add(m); }
R.poner('wooden_bucket_01', [XC + 0.3, 4.4, 0], 0.3, { escala: 1.0 }); R.poner('wooden_bucket_01', [XC - 1.4, 4.7, 0], 1.3, { escala: 1.0 });
R.poner('wooden_crate_02', [XC + 3.4, 4.6, 0], 0.4); R.poner('wooden_crate_01', [XC - 3.3, 4.6, 0], 0.2);
for (const [x, a] of [[-2.85, 0.25], [-2.65, -0.2], [3.55, -0.3]]) { const h = herramienta(a < 0 ? 'pala' : 'pico', gC); h.position.set(XC + x, F - 0.35, 1.0); h.rotation.y = a; }
// la carretilla
const gCarr = new THREE.Group(); gC.add(gCarr); en(gCarr);
caja([0.7, 1.0, 0.32], [0, 0, 0.55], madera, [0, 0, 0], gCarr); for (const s of [-1, 1]) caja([0.05, 1.6, 0.05], [s * 0.3, -0.2, 0.42], maderaC, [rad(8), 0, 0], gCarr);
const rueda = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 16), hierro); rueda.rotation.z = Math.PI / 2; rueda.rotation.y = Math.PI / 2; rueda.position.set(0, 0.6, 0.24); gCarr.add(rueda);
caja([0.6, 0.85, 0.12], [0, 0, 0.75], piedra, [0, 0, 0], gCarr);
gCarr.position.set(XC + 2.5, 1.9, 0); gCarr.rotation.z = rad(-20);
en(gC);
R.suelo([XC - 3.8, -2.5, XC + 3.8, F - 0.2], { hojas: 0, papeles: 0, piedras: 6 });
const burbC = Array.from({ length: 18 }, (_, i) => ({ m: figura(bolaTex, [0.75, 0.9, 1.1], gC), f: i / 18, a: i * 2.1 }));
const soplo = Array.from({ length: 8 }, (_, i) => ({ m: figura(bolaTex, [0.6, 0.6, 0.62], gC), f: i / 8 }));
const pico = herramienta('pico', gC), pala = herramienta('pala', gC), balde = R.poner('wooden_bucket_01', [0, 0, 0], 0, { escala: 0.8 });
en(null);

// ============================== MUELLE (60) ==============================
const gM = en(new THREE.Group()); mundo.add(gM);
const HY = 6.2, HX = XM + 0.3;                                       // la boca de la esclusa
caja([12, 22, 0.2], [XM, 3, -0.1], tablas);
caja([200, 200, 0.1], [XM, 60, -0.6], aguaRio);
// la base de la torre: bloques de piedra, con dos arranques de arco
const TY = 15;
caja([14, 6, 7], [XM, TY + 3, 3.5], piedra);
for (let z = 0.8; z < 7; z += 0.8) caja([14.1, 0.05, 0.05], [XM, TY - 0.02, z], piedraC);
for (let z = 0; z < 7; z += 0.8) for (let x = -7 + ((z / 0.8) % 2) * 0.7; x < 7; x += 1.4) caja([0.05, 0.05, 0.8], [XM + x, TY - 0.03, z + 0.4], piedraC);
for (const s of [-1, 1]) caja([3.2, 6.2, 2.2], [XM + s * 3.2, TY + 3, 8.1], piedra);
// grúas de madera (palo, pluma y vientos) sobre la piedra
for (const [x, a] of [[-4.5, 35], [4.2, -40]]) {
  cil(0.14, 10, [XM + x, TY - 0.5, 5], viga, 10);
  const p = caja([0.16, 0.16, 7], [XM + x + Math.sin(rad(a)) * 2.6, TY - 1.0, 5 + Math.cos(rad(a)) * 2.6], viga, [0, rad(a), 0]);
  L.cable([XM + x, TY - 0.5, 10], [XM + x + Math.sin(rad(a)) * 5.8, TY - 1.2, 3 + Math.cos(rad(a)) * 5.8 + 2], 0.2, 0.02);
  L.cable([XM + x + Math.sin(rad(a)) * 5.4, TY - 1.2, 5 + Math.cos(rad(a)) * 5.4], [XM + x + Math.sin(rad(a)) * 5.4, TY - 1.2, 1.5], 0.0, 0.02);
}
// la boca de la esclusa: cilindro de hierro con puerta
cil(0.95, 3.4, [HX, HY, 1.7], hierro, 28); cil(1.05, 0.18, [HX, HY, 3.45], bronce, 28); cil(0.7, 0.3, [HX, HY, 3.65], hierro, 20); cil(0.06, 1.6, [HX + 0.5, HY, 4.4], negro, 8);
for (let r = 0; r < 3; r++) for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; cil(0.03, 0.04, [HX + Math.cos(a) * 0.96, HY + Math.sin(a) * 0.96, 0.4 + r * 0.9], bronce, 6); }
caja([1.1, 0.12, 2.0], [HX, HY - 0.92, 1.05], negro);                    // hueco de la puerta
const puertaM = new THREE.Group(); puertaM.position.set(HX - 0.55, HY - 1.0, 0); gM.add(puertaM); en(puertaM);
caja([1.1, 0.08, 2.0], [0.55, 0, 1.05], hierroV, [0, 0, 0], puertaM); for (const z of [0.4, 1.05, 1.7]) caja([1.0, 0.1, 0.06], [0.55, -0.03, z], hierro, [0, 0, 0], puertaM);
cil(0.05, 0.08, [0.95, -0.06, 1.05], bronce, 8, puertaM);
en(gM);
caja([2.4, 1.2, 0.2], [HX, HY - 1.2, 0.1], tablasOsc);                    // escalón
// la caseta de la compañía (izquierda) con su cartel
caja([3.0, 2.6, 3.2], [XM - 3.6, 9.5, 1.6], tablas); caja([3.4, 3.0, 0.15], [XM - 3.6, 9.5, 3.28], viga, [rad(-6), 0, 0]);
cartel(XM - 3.6, 8.15, 2.75, 2.6, 0.42, 'N.Y. BRIDGE CO.', toon([0.12, 0.2, 0.15], 0.8), '#f1e3b5', 0.17);
caja([0.9, 0.08, 1.9], [XM - 3.2, 8.16, 0.95], viga); I.ventanaY(XM - 4.3, 8.18, 1.6, 0.6, 0.7);
// cosas del muelle: barriles, cajones, rollo de soga, faroles
R.poner('wooden_crate_02', [XM + 2.6, 7.4, 0], 0.4); R.poner('wooden_bucket_01', [XM + 3.3, 7.9, 0], 1.1); R.poner('wooden_crate_01', [XM + 3.0, 9.0, 0], 0.2);
R.poner('wooden_crate_02', [XM - 1.9, 8.6, 0], 0.7); R.poner('wooden_crate_01', [XM + 2.1, 3.3, 0], 0.5);
const soga = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 8, 20), maderaC); soga.position.set(XM - 1.6, 4.4, 0.09); gM.add(soga);
const soga2 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.08, 8, 20), maderaC); soga2.position.set(XM - 1.6, 4.4, 0.25); gM.add(soga2);
for (const [x, y] of [[-2.6, 4.6], [2.9, 5.4]]) farol(XM + x, y, 0.1);
for (const x of [-5.9, 5.9]) for (let y = -6; y < 13; y += 1.6) cil(0.12, 1.1, [XM + x, y, 0.4], viga, 8);         // pilotes del borde
R.suelo([XM - 5.5, -6, XM + 5.5, 12], { hojas: 0.3, papeles: 0.05, piedras: 0.8 });
en(null);

// ============================== CUARTO (120) ==============================
const gR = en(new THREE.Group()); mundo.add(gR);
const FR = 5.5, ANR = 7.6, ALR = 3.9;
const VX0 = XR + 0.1, VX1 = XR + 2.4, VZ0 = 1.0, VZ1 = 3.2;                 // la ventana grande
caja([ANR + 0.6, 9, 0.2], [XR, 1.25, -0.1], tablas);
paredFondo(XR, ANR, FR, ALR, revoque, [[VX0, VX1, VZ0, VZ1]]);
costadosTecho(XR, ANR, FR, ALR, revoque);
caja([ANR, 0.05, 0.16], [XR, FR - 0.02, 0.08], madera);
// marco de la ventana y lo que se ve: el río y la torre a lo lejos
const VXC = (VX0 + VX1) / 2;
for (const x of [VX0 - 0.05, VX1 + 0.05, VXC]) caja([0.1, 0.12, VZ1 - VZ0], [x, FR, (VZ0 + VZ1) / 2], madera);
for (const z of [VZ0, VZ1, (VZ0 + VZ1) / 2]) caja([VX1 - VX0 + 0.2, 0.12, 0.08], [VXC, FR, z], madera);
caja([VX1 - VX0 + 0.5, 0.3, 0.08], [VXC, FR - 0.12, VZ0 - 0.06], madera);
caja([30, 0.2, 30], [XR, FR + 28, 4], toon([0.62, 0.80, 0.95], 0.9));                       // cielo lejano
caja([40, 20, 0.1], [XR, FR + 14, -1.5], aguaRio);                                            // río
const TWX = VXC + 2.0, TWY = FR + 24;
caja([3.4, 2.2, 13], [TWX, TWY, 3.5], piedraC); for (const s of [-1, 1]) caja([0.9, 0.3, 4.2], [TWX + s * 0.75, TWY - 1.15, 6.4], toon([0.3, 0.32, 0.38], 0.8));
caja([3.8, 2.4, 0.5], [TWX, TWY, 10.2], piedra);
for (const x of [-12, -6, 6, 10]) caja([3, 2, entre(2, 5)], [XR + x, FR + 22, 0], toon([0.55, 0.45, 0.4], 0.8));           // casas de la otra orilla
// el catalejo en su trípode, apuntando a la ventana
const gTel = new THREE.Group(); gTel.position.set(XR + 1.55, 4.3, 0); gR.add(gTel); en(gTel);
for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; caja([0.04, 0.04, 1.7], [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.82], madera, [Math.sin(a) * 0.17, -Math.cos(a) * 0.17, 0], gTel); }
const tubo = cil(0.07, 1.1, [0, 0.15, 1.72], bronce, 16, gTel); tubo.rotation.x = rad(-78); const ocular = cil(0.04, 0.3, [0, -0.45, 1.6], bronce, 10, gTel); ocular.rotation.x = rad(-78);
en(gR);
// la cama (los pies hacia la cámara) con la manta
const BX = XR - 1.7, BY = 3.9;
caja([1.9, 0.12, 1.5], [BX, FR - 0.1, 0.95], madera); caja([1.9, 0.12, 0.8], [BX, BY - 1.35, 0.55], madera);
caja([1.8, 2.7, 0.35], [BX, BY + 0.05, 0.42], sabana); caja([1.86, 2.0, 0.22], [BX, BY - 0.25, 0.72], manta);
caja([1.2, 0.45, 0.25], [BX, FR - 0.45, 0.78], sabana);
for (const s of [-1, 1]) for (const yy of [BY - 1.3, FR - 0.15]) cil(0.05, 1.2, [BX + s * 0.9, yy, 0.6], madera, 8);
// mesa de luz con lámpara de aceite y papeles, cuadro, reloj, mecedora, biblioteca
caja([0.6, 0.5, 0.75], [BX - 1.4, FR - 0.5, 0.375], madera); cil(0.1, 0.35, [BX - 1.4, FR - 0.5, 0.95], vidrioV, 12);
const llamaL = figura(llamaTex, [1, 1, 1], gR);
R.poner('wall_clock', [XR - 0.95, FR - 0.08, 2.6], 0, { centro: true });
R.cuadro([BX, FR - 0.03, 2.45], 0.7, 0.5);
R.poner('Rockingchair_01', [XR + 3.0, 4.1, 0], -0.4);
R.poner('wooden_bookshelf_worn', [XR - 3.2, FR - 0.45, 0], 0);
caja([2.6, 1.8, 0.02], [XR + 0.3, 2.6, 0.01], toon([0.45, 0.14, 0.12], 0.8));                 // alfombra
// mesa con planos (a la derecha, adelante)
const MRZ = I.mesa(XR + 2.6, 2.0, 1.1, 0.7);
for (let i = 0; i < 4; i++) caja([0.4, 0.5, 0.012], [XR + 2.45 + i * 0.08, 2.0 + entre(-0.1, 0.1), MRZ + 0.006 + i * 0.012], crema, [0, 0, entre(-0.3, 0.3)]);
I.luces(gR, XR, 1.0, 3.4, 13, FR);
const sol = new THREE.PointLight(0xfff0d0, 22, 0, 2); sol.position.set(VXC, FR - 1.0, 2.6); gR.add(sol);
R.suelo([XR - 3.6, -2.5, XR + 3.6, FR - 0.2], { hojas: 0, papeles: 0.03, piedras: 0 });
const papeles = new THREE.Group(); gR.add(papeles); en(papeles); caja([0.3, 0.02, 0.38], [0, 0, 0], crema, [0, 0, 0], papeles); caja([0.3, 0.02, 0.38], [0.03, -0.02, 0.02], crema, [0, 0, 0.1], papeles);
en(null);

// ============================== ESCLUSA (180) ==============================
const gE = en(new THREE.Group()); mundo.add(gE);
const FE = 5.0, ANE = 7.0, ALE = 3.7;
caja([ANE + 0.6, 9, 0.2], [XE, 1.0, -0.1], tablasOsc);
paredFondo(XE, ANE, FE, ALE, hierroV, [[XE - 3.0, XE - 1.9, 0, 2.2]]);
costadosTecho(XE, ANE, FE, ALE, hierroV, hierroV);
for (let z = 0.6; z < ALE; z += 0.9) { caja([ANE, 0.05, 0.06], [XE, FE - 0.02, z], toon([0.22, 0.26, 0.24], 0.8)); for (let x = -ANE / 2 + 0.2; x < ANE / 2; x += 0.3) cil(0.025, 0.04, [XE + x, FE - 0.03, z + 0.08], hierro, 6); }
for (let x = -ANE / 2 + 0.6; x < ANE / 2; x += 1.2) caja([0.12, 0.08, ALE], [XE + x, FE - 0.04, ALE / 2], toon([0.24, 0.28, 0.26], 0.8));
for (let y = -2.4; y < FE; y += 1.0) caja([ANE, 0.12, 0.18], [XE, y, ALE - 0.09], toon([0.24, 0.28, 0.26], 0.8));
// puerta redonda al tubo (izquierda) y cartel
const gPE = new THREE.Group(); gPE.position.set(XE - 3.0, FE - 0.05, 0); gE.add(gPE); en(gPE);
caja([1.1, 0.08, 2.2], [0.55, 0, 1.1], hierro, [0, 0, 0], gPE); for (const z of [0.5, 1.1, 1.7]) caja([0.95, 0.1, 0.06], [0.55, -0.03, z], toon([0.25, 0.25, 0.27], 0.7), [0, 0, 0], gPE);
en(gE);
caja([1.1, 0.2, 2.2], [XE - 2.45, FE + 0.6, 1.1], negro);
cartel(XE - 2.45, FE - 0.06, 2.55, 1.2, 0.3, 'AL CAJÓN', crema, '#2a1c14', 0.14);
// banco largo contra el fondo
const BZ = 0.62;
caja([4.6, 0.55, 0.08], [XE + 0.6, FE - 0.4, BZ], madera); for (const x of [-1.5, 0.6, 2.7]) caja([0.08, 0.45, BZ], [XE + x, FE - 0.4, BZ / 2], madera);
caja([4.6, 0.06, 0.4], [XE + 0.6, FE - 0.08, BZ + 0.45], madera);
caja([4.7, 0.06, BZ + 0.04], [XE + 0.6, FE - 0.82, (BZ + 0.04) / 2], maderaC);   // frente del banco: tapa las piernas de los sentados
// válvula y manómetro de la esclusa (derecha)
const agujaE = manometro(XE + 2.55, FE - 0.08, 2.65, 0.36, ['0', '1', '2', '3'], gE);
cartel(XE + 2.55, FE - 0.07, 2.12, 0.75, 0.18, 'PRESIÓN', crema, '#2a1c14', 0.1);
cil(0.05, 0.5, [XE + 1.5, FE - 0.25, 2.3], negro, 8).rotation.x = Math.PI / 2;
const volante = new THREE.Group(); volante.position.set(XE + 1.5, FE - 0.52, 2.3); gE.add(volante);
{ const aro = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 24), rojoT); aro.rotation.x = Math.PI / 2; volante.add(aro);
  for (let i = 0; i < 3; i++) caja([0.48, 0.03, 0.03], [0, 0, 0], rojoT, [0, i * Math.PI / 3, 0], volante); }
cil(0.06, 1.5, [XE + 1.5, FE - 0.1, 3.0], negro, 8);
// farol de gas en la pared y ojo de buey
caja([0.06, 0.3, 0.06], [XE - 0.6, FE - 0.15, 2.75], negro); const llamaE = figura(llamaTex, [1, 1, 1], gE);
{ const ojo = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), liso([0.4, 0.55, 0.6], 0.1, [0.5, 0.65, 0.7], 0.4)); ojo.rotation.x = Math.PI / 2; ojo.position.set(XE + 0.2, FE - 0.05, 2.7); gE.add(ojo);
  const a2 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 8, 24), bronce); a2.rotation.x = Math.PI / 2; a2.position.set(XE + 0.2, FE - 0.06, 2.7); gE.add(a2); }
// gancho con gorras y una pava; baldes
for (const [x, col] of [[-1.2, [0.35, 0.25, 0.2]], [-0.85, [0.3, 0.3, 0.32]]]) caja([0.26, 0.12, 0.12], [XE + x, FE - 0.1, 2.15], toon(col, 0.8));
R.poner('wooden_bucket_01', [XE - 1.7, FE - 0.5, 0], 0.4, { escala: 0.9 });
I.luces(gE, XE, 0.5, 3.2, 12, FE);
const lE = new THREE.PointLight(0xffb060, 10, 0, 2); lE.position.set(XE - 0.6, FE - 0.8, 2.9); gE.add(lE);
R.suelo([XE - 3.4, -2.5, XE + 3.4, FE - 0.2], { hojas: 0, papeles: 0.02, piedras: 1.5 });
// la botella de soda sobre el banco (vidrio verde, tapón) y sus burbujas
const BOT = new THREE.Vector3(XE + 2.2, FE - 0.45, BZ + 0.04);
const botella = new THREE.Group(); botella.position.copy(BOT); gE.add(botella); en(botella);
cil(0.075, 0.3, [0, 0, 0.15], vidrioV, 16, botella); cil(0.03, 0.12, [0, 0, 0.36], vidrioV, 10, botella);
en(gE);
const tapon = cil(0.035, 0.05, [BOT.x, BOT.y, BOT.z + 0.44], madera, 10);
const burbB = Array.from({ length: 22 }, (_, i) => ({ m: figura(bolaTex, [1.0, 1.05, 1.1], gE), f: i / 22, a: i * 2.3 }));
const libreta = caja([0.18, 0.03, 0.24], [0, 0, 0], crema, [0, 0, 0], mundo);
en(null);

// ============================== personajes ==============================
const pj = o => personaje({ manos: 'mano', calzado: 'bota', ...o });
const PROT = pj({ ropa: 'chaleco_marron', sombrero: 'boina' });                                  // el protagonista
const BURL = pj({ ropa: 'rojo', sombrero: 'gorra_gris', extras: ['bigote'] });                    // el que se ríe
const W2 = pj({ ropa: 'chaleco', sombrero: 'gorra_marron', extras: ['barba_bigote_negra'] });
const W3 = pj({ ropa: 'camisa', sombrero: 'pelo_negro' });
const W4 = pj({ ropa: 'gris', sombrero: 'gorra_azul', extras: ['bigote'] });
const ROEB = pj({ ropa: 'traje', sombrero: 'pelo_marron', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' });
const EMI = pj({ ropa: 'vestido', sombrero: 'pelo_rodete_marron', manos: 'mano_clara', calzado: 'zapato' });
const DOC = pj({ ropa: 'traje_marron', sombrero: 'bombin', extras: ['barba_bigote_gris', 'anteojos'], manos: 'mano_clara', calzado: 'zapato_marron' });
const TODOS = [PROT, BURL, W2, W3, W4, ROEB, EMI, DOC];
const oculto = { visible: false };
const DOBLA = [[[-0.27, 1.02], [-0.42, 0.72], [-0.22, 0.52]], [[0.27, 1.02], [0.42, 0.72], [0.22, 0.52]]];      // manos a las rodillas
const RODILLA = [[[-0.27, 1.02], [-0.40, 0.66], [-0.16, 0.48]], [[0.27, 1.02], [0.50, 0.80], [0.30, 0.62]]];
const CRUZA = [[[-0.27, 1.02], [-0.50, 0.78], [-0.12, 0.84]], [[0.27, 1.02], [0.50, 0.78], [0.12, 0.84]]];
const SUBE = (t, f) => { const s = Math.sin(t * 9 + f); return [[[-0.27, 1.02], [-0.46, 1.2 + 0.15 * s], [-0.36, 1.55 + 0.2 * s]], [[0.27, 1.02], [0.46, 1.2 - 0.15 * s], [0.36, 1.55 - 0.2 * s]]]; };
const PICA = (t, f) => mezclar(ARRIBA, ACERCA, 0.5 + 0.5 * Math.sin(t * 6 + f));
const PALEA = (t, f) => mezclar(ACERCA, POSES.senala, 0.5 + 0.5 * Math.sin(t * 4 + f));
/** Camina de a a b (x, y) entre t0 y t1. */
const anda = (t, t0, t1, a, b) => { const u = lin(t, t0, t1), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), fase = Math.hypot(x - a[0], y - a[1]) / 0.62;
  return u > 0 && u < 1 ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };
/** Doblado de dolor (a partir de t0). */
const doblado = (t, t0, extra = {}) => { const u = prog(t, t0, t0 + 0.35); return { aplastar: 1 - 0.16 * u, alto: -0.12 * u, inclina: 10 * u * Math.sin(t * 3), cara: u > 0.3 ? 'triste' : 'sorpresa', brazos: u > 0.3 ? DOBLA : 'quieto', ...extra }; };

// ---------- cámara ----------
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const mid = (a, b) => (a + b) / 2;
k.shots([
  // CAJÓN: cavando bajo el río; la escalera de la salida
  S(0, [-0.6, -0.7, 1.9], [0.0, 2.4, 1.3], { des: 0.5 }),
  S(1.2, [0.4, -1.0, 2.1], [0.3, 2.6, 1.5], { glide: true, des: 0.5 }),
  S(Math.max(2.2, dolorT - 0.3), [-2.7, 0.9, 1.9], [-1.9, 3.6, 1.3], { des: 0.6 }),
  S(rapidoT - 0.35, [1.7, 1.3, 1.9], [LX, LY - 0.3, 2.2], { des: 0.6 }),
  S(c[1], [0.8, -2.6, 2.2], [0.2, 5.4, 1.6], { glide: true, des: 0.35 }),
  S(c[2], [0.6, 1.6, 2.1], [LX - 0.1, LY - 0.4, 1.9], { des: 0.6 }),
  S(tortT - 0.1, [1.6, 2.6, 2.1], [LX - 0.3, LY - 0.4, 2.0], { des: 0.8 }),
  S(voyT - 0.1, [0.3, 1.3, 1.7], [LX, LY - 0.3, 2.9], { des: 0.6 }),
  S(c[3], [0.0, -3.3, 2.25], [0.0, 5.4, 1.9], { glide: true, des: 0.3 }),
  S(cajaT, [-1.6, -0.4, 2.0], [-2.4, 3.0, 0.5], { glide: true, des: 0.5 }),
  S(lechoT, [2.2, -0.6, 1.9], [3.6, 3.6, 0.8], { des: 0.5 }),
  S(c[4], [-1.4, -0.2, 2.1], [-2.3, 4.6, 2.2], { des: 0.6 }),
  S(aguaT - 0.2, [-0.9, 0.9, 1.6], [-2.55, 2.3, 0.1], { foco: 2.0, des: 1.6 }),
  S(c[5], [0.6, -1.9, 2.15], [-0.1, 3.0, 1.4], { des: 0.4 }),
  S(hondoT + 0.05, [-1.05, 3.0, 2.2], [-1.05, F, 2.15], { glide: true, foco: 2.5, des: 1.6 }),
  S(aprietaT - 0.1, [2.95, 2.6, 2.25], [2.95, 4.1, 2.2], { foco: 1.5, des: 2.0 }),
  // MUELLE: salen y se doblan
  S(c[6], [XM - 0.6, -3.0, 2.3], [XM + 0.1, HY, 1.6], { cut: true, des: 0.35 }),
  S(doblanT + 0.05, [XM + 0.7, 0.9, 2.0], [XM + 0.9, 3.9, 1.3], { des: 0.55 }),
  S(mareosT - 0.1, [XM - 1.5, 0.4, 2.0], [XM - 1.0, 3.6, 1.2], { des: 0.6 }),
  S(piernasT, [XM + 2.0, 1.3, 1.9], [XM + 2.1, 4.6, 1.0], { des: 0.6 }),
  S(c[7], [XM + 0.2, -1.4, 2.2], [XM + 0.6, 4.4, 1.7], { glide: true, des: 0.45 }),
  S(volverT - 0.3, [XM + 1.3, 0.1, 1.9], [XM + 1.3, 3.7, 1.2], { des: 0.5 }),
  // CUARTO: desde la ventana, y la esposa con las órdenes
  S(c[8], [XR - 0.8, -1.6, 2.2], [XR - 0.6, FR, 1.8], { cut: true, des: 0.35 }),
  S(ventanaT, [XR + 1.2, 2.4, 2.0], [VXC + 0.6, FR + 3, 2.4], { des: 0.4 }),
  S(esposaT - 0.15, [XR - 1.6, -0.5, 2.1], [XR - 1.5, 3.8, 1.6], { des: 0.4 }),
  S(ordenesT, [XR + 0.6, 0.2, 2.05], [XR + 1.6, 3.4, 1.5], { glide: true, des: 0.6 }),
  // ESCLUSA: el médico anota; que esperen
  S(c[9], [XE + 0.6, -2.4, 2.2], [XE + 0.6, FE, 1.5], { cut: true, des: 0.35 }),
  S(cientoT - 0.1, [XE + 1.5, -0.7, 2.15], [XE + 1.6, 3.2, 1.75], { des: 0.5 }),
  S(tresT - 0.1, [XE + 0.9, -0.2, 2.1], [XE + 1.6, 3.2, 1.9], { des: 0.6 }),
  S(c[10], [XE - 0.4, 0.2, 2.05], [XE + 0.4, FE, 1.3], { des: 0.5 }),
  S(esperenT, [XE - 1.0, 0.5, 2.0], [XE - 0.5, FE - 0.4, 1.2], { des: 0.5 }),
  // CAJÓN: a casi 24 m, no se cava más
  S(c[11], [-0.4, -1.4, 2.1], [-0.6, F, 1.7], { cut: true, des: 0.45 }),
  S(frenaT - 0.1, [-1.05, 3.1, 2.1], [-1.05, F, 2.05], { foco: 2.4, des: 1.8 }),
  // ESCLUSA: el que se reía espera; el porqué; la soda; por etapas
  S(c[12], [XE - 0.5, -1.0, 2.05], [XE + 0.2, FE, 1.3], { cut: true, des: 0.5 }),
  S(sentadoT - 0.1, [XE + 0.4, 2.0, 1.75], [XE + 0.4, FE, 1.25], { des: 0.7 }),
  S(c[13], [XE + 0.6, -2.6, 2.2], [XE + 0.6, FE, 1.7], { glide: true, des: 0.35 }),
  S(gasT - 0.2, [XE + 2.35, 3.5, 2.55], [XE + 2.55, FE - 0.08, 2.5], { glide: true, foco: 2.0, des: 2.0 }),
  S(c[14], [XE + 2.6, 2.8, 1.55], [BOT.x, BOT.y, BOT.z + 0.3], { glide: true, foco: 2.0, des: 2.0 }),
  S(golpeT - 0.15, [XE + 2.0, 3.7, 1.3], [BOT.x, BOT.y, BOT.z + 0.4], { foco: 1.0, des: 2.2 }),
  S(c[15], [XE - 0.2, -0.6, 2.1], [XE - 0.8, FE, 1.4], { glide: true, des: 0.5 }),
  S(etapasT - 0.2, [XE - 1.8, 1.2, 2.05], [XE - 2.4, FE, 1.3], { glide: true, des: 0.6 }),
  // MUELLE: sale despacio, derecho
  S(c[16], [XM - 0.4, -0.2, 2.1], [XM + 0.2, HY - 1, 1.5], { cut: true, des: 0.5 }),
  S(despacioT - 0.1, [XM + 0.6, -1.6, 2.2], [XM + 0.3, 3.6, 1.6], { des: 0.45 }),
  S(END - 0.3, [XM + 0.4, -2.6, 2.4], [XM + 0.3, 3.6, 1.9], { glide: true, des: 0.4 }),
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size, html) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px';
  if (html) { o.el.innerHTML = html; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '1000px'; o.el.style.lineHeight = '1.1'; } return o; };
{ const ny = grande('NUEVA YORK, 1872', c[3] + 0.1, cajaT + 0.6, 74, 'NUEVA YORK<br>1872'); ny.off = [540, 1420]; }
grande('110', cientoT, c[10] - 0.1, 110, '110<br><span style="font-size:56px">ENFERMOS</span>');
grande('1878', porqueT - 0.2, c[14] - 0.1, 72, '1878<br><span style="font-size:50px">BURBUJAS DE NITRÓGENO</span>');
tag({ text: 'Bajo el río', en: () => PROT.punto(0, 1.95), off: [-190, -240], from: 2.6, to: c[1] - 0.1 });
tag({ text: 'Compañero', en: () => BURL.punto(0, 1.95), off: [-210, -220], from: c[2] + 0.2, to: tortT - 0.1 });
tag({ text: 'Ingeniero jefe', en: () => ROEB.punto(0, 1.95), off: [190, -230], from: c[7] + 0.2, to: volverT - 0.35 });
tag({ text: 'Su esposa', en: () => EMI.punto(0, 1.95), off: [-170, -220], from: esposaT + 0.1, to: c[9] - 0.1 });
tag({ text: 'Médico de la obra', en: () => DOC.punto(0, 1.95), off: [-150, -240], from: c[9] + 0.25, to: cientoT - 0.15 });

// ---------- sonidos ----------
for (let t = 0.15; t < c[3]; t += 0.52) if (t < c[2] || t > voyT) sfx(t, 'tap', 0.32);
sfx(rapidoT, 'step', 0.4); sfx(rapidoT + 0.25, 'step', 0.4); sfx(rapidoT + 0.5, 'step', 0.35);
sfx(rieT, 'pop', 0.3); sfx(voyT, 'step', 0.4); sfx(voyT + 0.3, 'step', 0.35);
sfx(aireT, 'hiss', 0.45); sfx(aguaT, 'splash', 0.3); sfx(aprietaT, 'riser', 0.35);
sfx(c[6] + 0.1, 'clang', 0.5); sfx(doblanT, 'thud', 0.45); sfx(piernasT, 'thud', 0.35);
sfx(ingT + 0.3, 'thud', 0.6);
sfx(esposaT + 0.3, 'step', 0.35); sfx(esposaT + 0.7, 'step', 0.35); sfx(ordenesT + 0.4, 'step', 0.35);
sfx(c[9] + 0.3, 'tap', 0.3); sfx(raroT, 'clang', 0.35); sfx(esperenT, 'hiss', 0.35);
sfx(frenaT, 'thud', 0.55); sfx(frenaT + 0.2, 'clang', 0.4);
sfx(golpeT, 'pop', 0.6); sfx(golpeT + 0.05, 'hiss', 0.5);
sfx(etapasT, 'clang', 0.4); sfx(c[16] + 0.2, 'clang', 0.45); sfx(c[16] + 0.7, 'whoosh', 0.3);
k.sacudir(ingT + 0.3, 0.06, 0.5);

// ============================== línea de tiempo ==============================
const llevar = (obj, P, br, dz = 0, dy = -0.06) => { const h = manoMundo(P, br); obj.visible = true; obj.position.set(h.x, h.y + dy, h.z + dz); };

function cajon(t) {
  const fase2 = t >= c[11];                                          // la vuelta del final: no se cava más
  MECHEROS.forEach(m => llamaEn(m.m, t, m.x, F - 0.32, m.z, 0.2, m.f));
  // profundidad y presión: suben con la frase "más hondo, más aprieta"
  const ip = t < hondoT ? 0 : t < aprietaT ? 1 : 2; PROF.forEach((p, i) => { p.visible = fase2 ? i === 2 : i === ip; });
  tAlto.visible = fase2 && t > frenaT;
  agujaEn(agujaC, fase2 ? 0.8 : 0.45 + 0.35 * prog(t, hondoT, aprietaT + 0.6) + 0.01 * Math.sin(t * 20));
  // burbujas en el pozo y soplido del caño
  burbC.forEach(b => { const u = ((t * 0.7) + b.f) % 1; ver(b.m, true, POZO.x + Math.cos(b.a) * 0.5, POZO.y + Math.sin(b.a) * 0.4, 0.08 + u * 0.25, 0.07 * (1 - u) + 0.02, 0.07 * (1 - u) + 0.02, 0.7 * (1 - u)); });
  soplo.forEach(s => { const u = ((t * 1.1) + s.f) % 1, on = t > aireT - 0.3 && t < c[6]; ver(s.m, on, bocaAire.x + 0.2 * Math.sin(u * 9), bocaAire.y - u * 0.6, bocaAire.z - u * 1.2, 0.2 + 0.5 * u, 0.2 + 0.5 * u, 0.45 * (1 - u)); });
  // personajes
  const prBr = fase2 ? (t > frenaT ? POSES.quieto : PICA(t, 0)) : PICA(t, 0);
  const prot = { x: XC - 0.3, y: 2.4, cara: t > rapidoT && t < c[3] ? 'serio' : fase2 && t > frenaT ? 'sorpresa' : 'neutro', brazos: prBr };
  PROT.posar(vivo(prot, t, 0)); llevar(pico, PROT, prBr, 0.3); pico.rotation.set(0, rad(fase2 && t > frenaT ? 10 : -25 + 70 * (0.5 + 0.5 * Math.sin(t * 6))), 0);
  pico.visible = !(fase2 && t > frenaT + 0.3);
  if (fase2 && t > frenaT + 0.3) { pico.visible = true; pico.position.set(XC - 0.1, 2.5, 0.4); pico.rotation.set(0, rad(80), 0); }
  const w2Br = fase2 && t > frenaT ? POSES.quieto : PALEA(t, 1);
  W2.posar(vivo({ x: XC - 1.9, y: 3.6, cara: t > dolorT && t < c[3] ? 'triste' : 'normal', brazos: t > dolorT && t < c[2] ? RODILLA : w2Br,
    aplastar: t > dolorT && t < c[2] ? 0.9 : 1 }, t, 1));
  if (t > dolorT && t < c[2]) pala.visible = false; else { llevar(pala, W2, w2Br, 0.1); pala.rotation.set(0, rad(-30), 0); }
  if (t > hondoT && t < c[6]) { W2.posar(oculto); pala.visible = false; }
  // W3 sube rápido por la escalera
  if (!fase2) {
    const sube = prog(t, rapidoT - 0.2, rapidoT + 1.6);
    if (t < rapidoT - 0.2) { W3.posar(vivo({ x: XC + 1.1, y: 4.6, cara: 'normal', brazos: mezclar(ACERCA, POSES.quieto, 0.4) }, t, 2)); llevar(balde, W3, mezclar(ACERCA, POSES.quieto, 0.4), -0.35); }
    else if (sube < 1) { const p = anda(t, rapidoT - 0.2, rapidoT + 0.2, [XC + 1.1, 4.6], [LX, LY - 0.55]); W3.posar(vivo({ ...p, alto: (p.alto || 0) + 3.2 * prog(t, rapidoT + 0.2, rapidoT + 1.6), cara: 'canchero', brazos: t > rapidoT + 0.2 ? SUBE(t, 0) : p.brazos }, t, 2)); balde.visible = false; }
    else { W3.posar(oculto); balde.visible = false; }
    // el compañero que se ríe: al pie de la escalera, después sube
    if (t > c[1] - 0.2 && t < c[3]) {
      const s2 = prog(t, voyT, voyT + 1.3), rie = t > rieT - 0.1 && t < voyT;
      BURL.posar(vivo({ x: LX - 0.15, y: LY - 0.6, alto: 3.2 * s2 + (rie ? 0.04 * Math.abs(Math.sin(t * 13)) : 0), cara: rie ? 'feliz' : 'canchero',
        brazos: t > voyT ? SUBE(t, 1) : t > tortT ? SENALA_IZQ : t > rieT ? 'jarras' : 'quieto', ladeo: rie ? 6 * Math.sin(t * 12) : 0 }, t, 3));
    }
  } else { W3.posar(oculto); balde.visible = false;
    W4.posar(vivo({ x: XC + 1.6, y: 3.3, cara: t > frenaT ? 'sonrisa' : 'normal', brazos: t > frenaT ? 'jarras' : PALEA(t, 2) }, t, 4)); }
}

function muelle(t) {
  const final = t >= c[16];
  // puerta de la esclusa: se abre al salir
  const t0 = final ? c[16] + 0.1 : c[6] + 0.05;
  puertaM.rotation.z = -1.6 * prog(t, t0, t0 + 0.45);
  if (!final) {
    // salen: BURL se dobla, W2 se sienta mareado, W3 no puede con las piernas
    const sale = (P, ts, meta, dolorAt, f, extra = {}) => {
      if (t < ts) { P.posar(oculto); return; }
      const p = anda(t, ts, ts + 0.9, [HX, HY - 1.2], meta);
      P.posar(vivo(t < dolorAt ? { ...p, cara: 'normal' } : { ...meta.length && { x: meta[0], y: meta[1] }, ...doblado(t, dolorAt, extra) }, t, f));
    };
    sale(BURL, c[6] + 0.3, [XM + 0.9, 3.9], doblanT, 3);
    sale(W2, c[6] + 1.3, [XM - 1.3, 3.5], mareosT, 1, { brazos: TAPA, alto: -0.3, aplastar: 0.9 });
    sale(W3, piernasT - 0.95, [XM + 2.1, 4.6], piernasT, 2, { brazos: RODILLA, alto: -0.35, aplastar: 0.82 });
    // el ingeniero jefe: con los planos; cae
    if (t > c[7] - 0.3) {
      const cae = prog(t, ingT + 0.2, ingT + 0.6);
      const br = cae > 0.2 ? DOBLA : mezclar(POSES.quieto, ACERCA, 0.7);
      ROEB.posar(vivo({ x: XM + 0.9, y: 3.7, alto: -0.55 * cae, aplastar: 1 - 0.12 * cae, inclina: -14 * cae, cara: cae > 0.2 ? 'triste' : 'serio', brazos: br }, t, 5));
      if (cae < 0.3) { llevar(libreta, ROEB, br, 0.08); libreta.rotation.set(0, 0, 0); } else { libreta.visible = true; libreta.position.set(XM + 1.3, 3.4, 0.03); libreta.rotation.set(rad(90), 0, 0.4); }
      PROT.posar(vivo(t > ingT + 0.4 ? { ...anda(t, ingT + 0.4, ingT + 1.2, [XM + 2.4, 2.8], [XM + 1.85, 3.6]), cara: 'sorpresa', brazos: ARRIBA } : { x: XM + 2.4, y: 2.8, cara: 'normal' }, t, 0));
      if (t > ingT + 1.2) PROT.posar(vivo({ x: XM + 1.85, y: 3.6, cara: 'triste', brazos: SENALA_IZQ }, t, 0));
      BURL.posar(oculto); W2.posar(oculto); W3.posar(oculto);
    }
  } else {
    // el final: sale derecho, despacio, y se estira; atrás el protagonista
    const p = anda(t, c[16] + 0.3, c[16] + 2.0, [HX, HY - 1.2], [XM + 0.2, 3.6]);
    const llego = t > c[16] + 2.0;
    BURL.posar(vivo(llego ? { x: XM + 0.2, y: 3.6, cara: 'feliz', brazos: t > despacioT ? ARRIBA : 'jarras', alto: hop(t, despacioT + 0.1, 0.1, 0.35) } : { ...p, cara: 'sonrisa' }, t, 3));
    const p2 = anda(t, c[16] + 1.4, c[16] + 3.0, [HX, HY - 1.2], [XM + 1.5, 4.4]);
    PROT.posar(vivo(t > c[16] + 1.4 ? (t > c[16] + 3.0 ? { x: XM + 1.5, y: 4.4, cara: 'sonrisa', brazos: 'saludo' } : { ...p2, cara: 'normal' }) : oculto, t, 0));
    W4.posar(vivo({ x: XM - 1.0, y: 4.6, cara: 'canchero', brazos: 'jarras' }, t, 4));
  }
}

function cuarto(t) {
  llamaEn(llamaL, t, BX - 1.4, FR - 0.5, 1.13, 0.12, 2);
  ROEB.posar(vivo({ x: BX, y: BY + 0.6, alto: -0.62, cara: t > ventanaT ? 'serio' : 'triste', brazos: t > esposaT ? POSES.senala : 'quieto', ladeo: 8 }, t, 5));
  // la esposa: recibe las órdenes junto a la cama y sale hacia la derecha
  const t1 = ordenesT - 0.1;
  const p = t < t1 ? { x: BX + 1.15, y: BY - 0.2 } : anda(t, t1, t1 + 2.2, [BX + 1.15, BY - 0.2], [XR + 3.3, 2.4]);
  const br = t < esposaT ? POSES.quieto : mezclar(POSES.quieto, ACERCA, 0.75);
  EMI.posar(vivo({ ...p, cara: t > esposaT ? 'serio' : 'normal', brazos: p.brazos && t > t1 + 0.1 ? mezclar(p.brazos, ACERCA, 0.7) : br }, t, 6));
  if (t > esposaT - 0.1) llevar(papeles, EMI, t > t1 + 0.1 ? mezclar(p.brazos || POSES.quieto, ACERCA, 0.7) : br, 0.05); else { papeles.visible = true; papeles.position.set(BX + 0.55, BY - 0.7, 0.88); papeles.rotation.set(rad(90), 0, 0); }
}

function esclusa(t) {
  llamaEn(llamaE, t, XE - 0.6, FE - 0.32, 2.85, 0.2, 1);
  const lento = t > esperenT;
  // presión: baja de golpe al principio; después de "esperen", de a poco; al final por etapas
  let u = t < c[10] ? 0.75 - 0.1 * prog(t, c[9], c[10]) : t < c[12] ? 0.65 - 0.25 * prog(t, esperenT, c[11]) : 0.5 - 0.45 * prog(t, c[12], END);
  if (t > c[15]) u = 0.5 - 0.15 * Math.floor(prog(t, c[15], c[16]) * 3.99) / 3 * 3;
  agujaEn(agujaE, u + 0.005 * Math.sin(t * 25));
  volante.rotation.y = lento ? 0.6 * prog(t, esperenT, esperenT + 0.8) : 0;
  gPE.rotation.z = t > etapasT ? -1.4 * prog(t, etapasT, etapasT + 0.5) : 0;
  // botella: se abre de golpe y salen burbujas
  const abre = t > golpeT - 0.05;
  tapon.position.set(BOT.x + (abre ? 0.25 * prog(t, golpeT - 0.05, golpeT + 0.3) : 0), BOT.y, BOT.z + 0.44 + (abre ? 0.6 * Math.sin(Math.PI * prog(t, golpeT - 0.05, golpeT + 0.5)) - 0.4 * prog(t, golpeT + 0.25, golpeT + 0.5) : 0));
  burbB.forEach(b => { const v = (t - golpeT - b.f * 0.9) / 1.2, on = v > 0 && v < 1 && t < c[15];
    ver(b.m, on, BOT.x + Math.cos(b.a) * 0.05 * (1 + v * 3), BOT.y + Math.sin(b.a) * 0.04, BOT.z + 0.42 + v * 0.75, 0.05 + 0.03 * v, 0.05 + 0.03 * v, 0.85 * (1 - v)); });
  // médico, obreros sentados
  const dBr = t < c[10] ? mezclar(POSES.quieto, ACERCA, 0.7) : t < esperenT ? POSES.senala : t < c[11] ? ACERCA : 'quieto';
  if (t < c[12]) {
    DOC.posar(vivo({ x: XE + 1.9, y: 3.0, cara: t > tresT ? 'triste' : t > raroT ? 'serio' : 'normal', brazos: dBr, sinSombrero: t > tresT + 0.3 && t < c[10] + 0.3 }, t, 7));
    if (t < c[10]) llevar(libreta, DOC, dBr, 0.08); else libreta.visible = false;
    const sentado = t > esperenT + 0.2;
    W2.posar(vivo(sentado ? { x: XE - 0.6, y: FE - 0.55, alto: -0.55, cara: 'serio' } : { x: XE - 0.8, y: 3.2, cara: 'triste', brazos: TAPA }, t, 1));
    W3.posar(vivo(sentado ? { x: XE + 0.5, y: FE - 0.55, alto: -0.55, cara: 'neutro' } : { x: XE + 0.3, y: 3.6, cara: 'triste', brazos: RODILLA, aplastar: 0.9 }, t, 2));
    PROT.posar(vivo(sentado ? { x: XE - 1.6, y: FE - 0.55, alto: -0.55, cara: 'normal' } : { x: XE - 1.7, y: 3.9, cara: 'serio' }, t, 0));
  } else {
    libreta.visible = false;
    const pararse = (P, i, x, f, cara) => { const ts = etapasT + 0.2 + i * 0.6; const de2 = t > ts;
      P.posar(vivo(de2 ? { ...anda(t, ts, ts + 1.8, [x, FE - 0.9], [XE - 2.45, FE - 0.2]), cara: 'feliz' } : { x, y: FE - 0.55, alto: -0.5, cara }, t, f));
      if (t > ts + 1.8) P.posar(oculto); };
    // el que se reía: sentado, brazos cruzados, sin apuro
    pararse(PROT, 0, XE - 1.6, 0, 'normal');
    BURL.posar(vivo(t > etapasT + 1.4 ? { ...anda(t, etapasT + 1.4, etapasT + 3.3, [XE + 0.4, FE - 0.9], [XE - 2.45, FE - 0.2]), cara: 'sonrisa' } :
      { x: XE + 0.4, y: FE - 0.55, alto: -0.5, cara: t > sentadoT ? 'sonrisa' : 'canchero', brazos: CRUZA }, t, 3));
    if (t > etapasT + 3.3) BURL.posar(oculto);
    pararse(W3, 2, XE - 0.6, 2, 'neutro');
    if (t < c[14] || t >= c[15]) DOC.posar(vivo({ x: XE + 1.6, y: 3.9, cara: 'sonrisa', brazos: t > etapasT ? POSES.senala.map(a => a.map(p => [-p[0], p[1]])) : 'quieto' }, t, 7));
  }
}

k.run(t => {
  const x = camera.position.x, on = X => Math.abs(x - X) < 30;
  TODOS.forEach(p => p.posar(oculto)); libreta.visible = false; pico.visible = false; pala.visible = false; balde.visible = false; papeles.visible = false;
  gC.visible = on(XC); gM.visible = on(XM); gR.visible = on(XR); gE.visible = on(XE);
  if (on(XC)) cajon(t);
  if (on(XM)) muelle(t);
  if (on(XR)) cuarto(t);
  if (on(XE)) esclusa(t);
});
