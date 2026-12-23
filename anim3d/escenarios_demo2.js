// Segunda tanda de escenarios (23-dic): lugares nuevos hechos con las reglas de la primera, sin correcciones del usuario.
// node capture.mjs --page escenarios_demo2.html --stills 0 1 2 3 4 5
//   0 cocina · 1 aula · 2 bar · 3 sala de espera · 4 andén de tren · 5 esquina de barrio con kiosco
import * as THREE from 'three';
import { crearEscenario, rad } from '/lib/look2d.js';
import { decorado, relleno } from '/lib/look2d_kit.js';
import { kitCiudad } from '/lib/look2d_ciudad.js';
import { kitInterior } from '/lib/look2d_interior.js';
import { rng } from '/lib/kit.js';

const L = await crearEscenario();
const { mundo, camera, caja, cil, liso, toon, plano, texto, traer, personaje, en } = L;
const azar = rng(41), entre = (a, b) => a + (b - a) * azar(), de = l => l[Math.floor(azar() * l.length)];
const [asfalto, vereda, ladrillo, revoque, tablas, chapa, adoquin] = await Promise.all([
  L.pbr('asphalt_02', 0.5), L.pbr('cobblestone_01', 1.4, [0.82, 0.80, 0.78]), L.pbr('brick_wall_001', 0.6), L.pbr('beige_wall_001', 0.5),
  L.pbr('brown_planks_05', 0.8), L.pbr('corrugated_iron', 0.6), L.pbr('cobblestone_01', 1.0)]);
const pintada = c => { const m = revoque.clone(); m.color.setRGB(...c); return m; };
const marco = liso([0.12, 0.11, 0.11], 0.5), vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25), metal = liso([0.6, 0.62, 0.65], 0.3);
const blanco = plano([0.95, 0.95, 0.92]), gris = liso([0.3, 0.31, 0.33], 0.8), maderaC = liso([0.62, 0.42, 0.24], 0.6), madera = liso([0.35, 0.20, 0.10], 0.6);
const { arbol, HOJA } = decorado(L, { marco, vidrio, repisa: marco }, 8);
await L.cargarPiezas();
const R = await relleno(L, ['calle', 'casa', 'negocio', 'oficina'], 17);
await L.cargarObjetos(['rollershutter_door']);
const C = kitCiudad(L, R, 13), I = kitInterior(L, R), K = I.K;
const personas = [], SETS = [];
const pj = (o, pose) => { const p = personaje({ manos: 'mano_clara', calzado: 'zapato', ...o }); personas.push([p, pose]); return p; };
/** Texto sobre un cartel: ancho = lo que mide el cartel (con margen); familia 'mano' para lo escrito a mano. */
const rotulo = (txt, alto, color, x, y, z, rz = 0, ancho = null, familia = 'cartel') => { const t = texto(txt, alto, color, { ancho, familia }); t.position.set(x, y, z); t.rotation.z = rz; return t; };

// ============================== 0. COCINA de una casa ==============================
{ const g = en(new THREE.Group()); mundo.add(g); const X = 0, F = 5.5;
  I.baldosas(X, 7.4, -3, F, 0.55, [0.88, 0.86, 0.80], [0.74, 0.72, 0.66]); I.cuarto(X, 7.4, F, 3.7, pintada([1, 0.95, 0.75]), plano([0.94, 0.92, 0.86], false));
  // mesada con bajo mesada, anafe y pileta; azulejos arriba; alacenas a la izquierda; ventana sobre la pileta
  const fondoM = 0.62 * K, altoM = 0.9 * K, x0 = X - 3.5, x1 = X + 0.6;
  caja([x1 - x0, fondoM, altoM - 0.05], [(x0 + x1) / 2, F - fondoM / 2, (altoM - 0.05) / 2], toon([0.92, 0.90, 0.84], 0.8));
  for (let x = x0 + 0.5; x < x1; x += 0.95) { caja([0.86, 0.02, altoM - 0.25], [x, F - fondoM - 0.01, altoM / 2 - 0.02], toon([0.55, 0.70, 0.62], 0.75)); caja([0.16, 0.04, 0.03], [x, F - fondoM - 0.03, altoM - 0.28], metal); }
  caja([x1 - x0 + 0.06, fondoM + 0.05, 0.06], [(x0 + x1) / 2, F - fondoM / 2, altoM], liso([0.32, 0.30, 0.30], 0.25));
  caja([0.8, 0.6, 0.03], [X - 2.6, F - 0.42, altoM + 0.045], liso([0.05, 0.05, 0.05], 0.3));
  for (const [dx, dy] of [[-0.2, -0.13], [0.2, -0.13], [-0.2, 0.13], [0.2, 0.13]]) cil(0.09, 0.02, [X - 2.6 + dx, F - 0.42 + dy, altoM + 0.07], gris, 16);
  caja([0.8, 0.5, 0.02], [X - 0.6, F - 0.42, altoM + 0.035], metal); cil(0.025, 0.35, [X - 0.6, F - 0.12, altoM + 0.2], metal, 8); caja([0.04, 0.22, 0.03], [X - 0.6, F - 0.22, altoM + 0.37], metal);
  for (let x = x0; x < x1 - 0.01; x += 0.3) for (let z = altoM + 0.06; z < altoM + 0.85; z += 0.3) caja([0.29, 0.02, 0.29], [x + 0.15, F - 0.01, z + 0.15], toon((Math.round(x / 0.3) + Math.round(z / 0.3)) % 2 ? [0.95, 0.95, 0.95] : [0.70, 0.84, 0.92], 0.6));
  caja([1.7, 0.4 * K, 0.75 * K], [X - 2.7, F - 0.2 * K, 2.75], toon([0.92, 0.90, 0.84], 0.8));
  for (const dx of [-0.42, 0.42]) { caja([0.8, 0.02, 0.85], [X - 2.7 + dx, F - 0.4 * K - 0.01, 2.75], toon([0.55, 0.70, 0.62], 0.75)); caja([0.03, 0.04, 0.15], [X - 2.7 + dx * 0.2, F - 0.4 * K - 0.03, 2.5], metal); }
  I.ventanaY(X - 0.6, F - 0.01, 2.65, 1.4, 1.05);
  // heladera con imanes y papelitos (lo cotidiano)
  const hel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 2.25), toon([0.96, 0.96, 0.95], 0.7)); hel.position.set(X + 1.65, F - 0.45, 1.125); hel.castShadow = hel.receiveShadow = true; g.add(hel);
  caja([0.95, 0.02, 0.015], [X + 1.65, F - 0.88, 1.55], gris); caja([0.04, 0.05, 0.5], [X + 1.25, F - 0.9, 1.85], metal); caja([0.04, 0.05, 0.4], [X + 1.25, F - 0.9, 1.05], metal);
  for (const [dx, z, c] of [[0.1, 1.95, [0.95, 0.85, 0.3]], [0.3, 1.7, [0.9, 0.3, 0.3]], [-0.05, 1.25, [0.4, 0.7, 0.95]], [0.25, 1.05, [1, 1, 1]]]) caja([0.2, 0.01, 0.24], [X + 1.65 + dx, F - 0.885, z], toon(c, 0.8));
  // mesa con mantel y sillas; frutera y mate
  const hm = I.mesa(X + 0.9, 2.7, 1.3, 0.85); caja([1.4 * K, 0.95 * K, 0.01], [X + 0.9, 2.7, hm + 0.006], toon([0.85, 0.30, 0.25], 0.85));
  R.sobre('casa', [X + 0.9, 2.7, hm + 0.012], 1.2, 0, { prob: 1, cada: [0.15, 0.35] });
  I.silla(X + 0.4, 3.55, Math.PI); I.silla(X + 1.95, 2.7, rad(-90));
  R.poner('wall_clock', [X + 3.67, 3.4, 2.7], rad(-90), { centro: true });
  caja([0.02, 0.4, 0.5], [X + 3.68, 4.6, 1.9], plano([0.98, 0.97, 0.93])); rotulo('DIC', 0.08, '#c62828', X + 3.66, 4.6, 2.05, rad(-90), 0.32);
  I.contra('potted_plant_02', X + 3.0, F);
  I.luces(g, X, 2.0, 3.4, 18, F);
  pj({ ropa: 'vestido_delantal', sombrero: 'pelo_rodete_gris' }, { x: X - 1.0, y: 4.3, cara: 'feliz', brazos: 'saludo' });
  pj({ ropa: 'buzo', sombrero: 'pelo_marron' }, { x: X + 0.2, y: 3.0, cara: 'sorpresa', escala: 0.6 });
  SETS.push({ pos: [X + 0.1, -2.7, 1.75], look: [X - 0.3, F, 1.55], foco: 6.5 });
}

// ============================== 1. AULA de escuela ==============================
{ const g = en(new THREE.Group()); mundo.add(g); const X = 80, F = 6;
  I.baldosas(X, 8, -3, F, 0.6, [0.55, 0.55, 0.53], [0.48, 0.48, 0.46]); I.cuarto(X, 8, F, 3.9, pintada([1, 0.96, 0.86]), plano([0.94, 0.94, 0.92], false));
  I.franja(X, 8, F, 1.3, toon([0.42, 0.62, 0.50], 0.8));                                                  // pintura verde de abajo
  caja([4.4, 0.08, 1.7], [X, F - 0.05, 2.25], madera); caja([4.2, 0.06, 1.55], [X, F - 0.09, 2.25], toon([0.13, 0.27, 0.20], 0.9));   // pizarrón
  caja([4.2, 0.14, 0.04], [X, F - 0.15, 1.42], madera);
  rotulo('25 de Mayo de 1810', 0.17, '#f5f5ee', X - 0.4, F - 0.13, 2.65, 0, 3.4, 'mano'); rotulo('La Revolución', 0.14, '#f5f5ee', X - 0.9, F - 0.13, 2.3, 0, 2.0, 'mano');
  for (const [dx, z, w] of [[0.9, 2.0, 0.9], [1.2, 1.8, 0.6], [-1.2, 1.85, 1.1]]) caja([w, 0.02, 0.025], [X + dx, F - 0.13, z], plano([0.9, 0.9, 0.85]));
  'ABCDEFGH'.split('').forEach((l, i) => { const x = X - 2.6 + i * 0.74; caja([0.5, 0.02, 0.5], [x, F - 0.02, 3.4], toon([[0.9, 0.3, 0.3], [0.3, 0.55, 0.9], [0.95, 0.8, 0.2], [0.35, 0.7, 0.35]][i % 4], 0.8)); rotulo(l, 0.18, '#ffffff', x, F - 0.04, 3.4, 0, 0.4); });
  R.poner('wall_clock', [X + 3.0, F - 0.05, 3.0], 0, { centro: true });
  // bandera argentina en el rincón
  cil(0.03, 2.9, [X - 3.4, F - 0.5, 1.45], metal, 8);
  [[0.45, 0.72, 0.9], [0.97, 0.97, 0.97], [0.45, 0.72, 0.9]].forEach((c, i) => caja([0.95, 0.02, 0.22], [X - 2.9, F - 0.5, 2.62 - i * 0.22], toon(c, 0.8)));
  const solB = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16).rotateX(Math.PI / 2), toon([0.95, 0.75, 0.2], 0.8)); solB.position.set(X - 2.9, F - 0.52, 2.4); g.add(solB);
  // escritorio de la maestra con libros y un globo terráqueo; pupitres a los costados (el pasillo del medio, libre)
  const he = I.mesa(X + 2.3, 4.3, 1.5, 0.8); R.sobre('oficina', [X + 2.0, 4.3, he], 0.8, 0, { prob: 1 });
  cil(0.02, 0.35, [X + 2.75, 4.3, he + 0.17], metal, 8); const globo = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), toon([0.25, 0.5, 0.85], 0.7)); globo.position.set(X + 2.75, 4.3, he + 0.55); g.add(globo);
  for (const [x, y] of [[-2.5, 1.6], [-2.5, 3.2], [2.6, 1.6]]) { const hp = I.mesa(X + x, y, 0.9, 0.55, 0.7, maderaC); I.silla(X + x, y + 0.55, Math.PI, toon([0.25, 0.4, 0.65], 0.7));
    caja([0.3 * K, 0.22 * K, 0.04], [X + x + 0.1, y, hp + 0.02], toon([0.9, 0.3, 0.3], 0.8)); }
  for (const x of [-2, 2]) for (const y of [1, 4]) I.tubo(X + x, y, 3.88);
  I.luces(g, X, 2.0, 3.6, 14, F);
  pj({ ropa: 'blusa_falda', sombrero: 'pelo_rodete_marron', extras: ['anteojos'] }, { x: X + 0.9, y: 4.6, cara: 'serio', brazos: 'senala' });
  pj({ ropa: 'remera', sombrero: 'pelo_negro' }, { x: X - 0.6, y: 3.1, cara: 'sorpresa', escala: 0.6 });
  SETS.push({ pos: [X + 0.2, -2.6, 1.85], look: [X, F, 1.75], foco: 7.0 });
}

// ============================== 2. BAR de barrio ==============================
{ const g = en(new THREE.Group()); mundo.add(g); const X = 160, F = 5.5;
  caja([7.6, 9, 0.2], [X, 1, -0.1], tablas); I.cuarto(X, 7.4, F, 3.8, pintada([0.62, 0.20, 0.18]), plano([0.80, 0.74, 0.62], false));
  I.franja(X, 7.4, F, 1.2, madera);
  // contra el fondo: espejo con estantes de botellas, cartel; la barra delante con la cafetera; banquetas
  caja([4.6, 0.03, 1.3], [X - 1.3, F - 0.02, 2.1], liso([0.55, 0.60, 0.65], 0.05));
  for (const z of [1.55, 2.05, 2.55]) I.estante(X - 1.3, F - 0.2, z, 4.4);
  caja([3.4, 0.08, 0.6], [X - 1.3, F - 0.05, 3.42], madera); rotulo('BAR EL TANO', 0.3, '#f3d28a', X - 1.3, F - 0.1, 3.42, 0, 3.0);
  const altoB = 1.1 * K; caja([4.6, 0.7, altoB - 0.06], [X - 1.3, 3.7, (altoB - 0.06) / 2], madera); caja([4.8, 0.85, 0.07], [X - 1.3, 3.7, altoB], liso([0.15, 0.10, 0.07], 0.3));
  caja([0.55, 0.45, 0.5], [X - 2.6, 3.75, altoB + 0.3], metal); for (const dx of [-0.12, 0.12]) cil(0.03, 0.12, [X - 2.6 + dx, 3.5, altoB + 0.17], gris, 8);
  for (let i = 0; i < 4; i++) cil(0.05, 0.1, [X - 2.0 + i * 0.13, 3.55, altoB + 0.09], plano([0.98, 0.98, 0.96]), 12);                 // pocillos
  for (const x of [-2.8, -1.3, 0.2]) I.banqueta(X + x, 2.95);
  // la tele con el partido arriba a la derecha, una mesita con dos sillas y la pizarra del menú
  caja([1.3, 0.1, 0.78], [X + 2.3, F - 0.08, 2.9], liso([0.05, 0.05, 0.05], 0.3)); caja([1.2, 0.02, 0.68], [X + 2.3, F - 0.14, 2.9], liso([0.15, 0.55, 0.2], 0.5, [0.15, 0.55, 0.2], 0.6));
  caja([0.02, 0.025, 0.6], [X + 2.3, F - 0.16, 2.9], plano([1, 1, 1])); caja([1.2, 0.025, 0.02], [X + 2.3, F - 0.16, 2.9], plano([1, 1, 1]));
  cil(0.35 * K, 0.04, [X + 2.2, 2.4, 0.74 * K], liso([0.15, 0.10, 0.07], 0.3), 24); cil(0.04, 0.74 * K, [X + 2.2, 2.4, 0.37 * K], metal, 8);
  I.silla(X + 1.5, 2.4, rad(90)); I.silla(X + 2.9, 2.6, rad(-90));
  caja([0.9, 0.04, 1.2], [X + 2.3, F - 0.04, 1.75], toon([0.12, 0.12, 0.12], 0.9)); caja([1.0, 0.05, 1.3], [X + 2.3, F - 0.02, 1.75], madera);
  rotulo('Café', 0.13, '#f5f5ee', X + 2.3, F - 0.07, 2.2, 0, 0.75, 'mano'); rotulo('Medialunas', 0.09, '#f5f5ee', X + 2.3, F - 0.07, 1.95, 0, 0.75, 'mano'); rotulo('Tostado', 0.09, '#f5f5ee', X + 2.3, F - 0.07, 1.75, 0, 0.75, 'mano');
  for (const x of [-2.4, 0.4]) { R.techo('hanging_industrial_lamp', [X + x, 3.4, 3.35]); const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), liso([1, 0.9, 0.7], 0.4, [1, 0.85, 0.6], 2)); b.position.set(X + x, 3.4, 3.0); g.add(b); }
  I.luces(g, X, 2.0, 3.4, 16, F);
  pj({ ropa: 'chaleco', sombrero: 'pelo_negro', extras: ['bigote'] }, { x: X - 1.3, y: 4.45, cara: 'canchero', brazos: 'saludo' });
  pj({ ropa: 'remera_celeste', sombrero: 'gorra_azul' }, { x: X + 0.9, y: 2.7, cara: 'feliz', brazos: 'senala' });
  SETS.push({ pos: [X + 0.2, -2.6, 1.75], look: [X - 0.3, F, 1.6], foco: 6.3 });
}

// ============================== 3. SALA DE ESPERA de un consultorio ==============================
{ const g = en(new THREE.Group()); mundo.add(g); const X = 240, F = 5.5;
  I.baldosas(X, 7.4, -3, F, 0.6, [0.92, 0.93, 0.94], [0.84, 0.86, 0.88]); I.cuarto(X, 7.4, F, 3.7, pintada([0.82, 0.92, 1.0]), plano([0.96, 0.96, 0.95], false));
  I.franja(X, 7.4, F, 1.0, toon([0.55, 0.72, 0.85], 0.8));
  // recepción con monitor; turnero en la pared; puerta del consultorio; sillas de espera; dispenser de agua; planta y afiche
  const altoR = 1.05 * K; caja([2.4, 0.7, altoR], [X + 1.7, 4.4, altoR / 2], toon([0.96, 0.96, 0.95], 0.8)); caja([2.5, 0.8, 0.05], [X + 1.7, 4.4, altoR + 0.02], toon([0.45, 0.62, 0.78], 0.8));
  caja([0.6, 0.05, 0.4], [X + 1.4, 4.55, altoR + 0.3], liso([0.08, 0.08, 0.09], 0.3)); caja([0.06, 0.06, 0.15], [X + 1.4, 4.58, altoR + 0.1], gris);
  caja([1.1, 0.06, 0.45], [X + 1.7, F - 0.05, 2.9], liso([0.04, 0.04, 0.04], 0.3)); rotulo('TURNO 23', 0.14, '#ff4d3a', X + 1.7, F - 0.09, 2.9, 0, 0.95);
  I.puertaY(X - 0.6, F, [0.92, 0.92, 0.90], 'CONSULTORIO 2');
  for (const x of [-3.1, -2.35]) R.poner('plastic_monobloc_chair_01', [X + x, 4.7, 0], 0);
  caja([0.45, 0.45, 1.0], [X + 3.25, F - 0.35, 0.5], toon([0.95, 0.95, 0.95], 0.8)); cil(0.17, 0.5, [X + 3.25, F - 0.35, 1.25], liso([0.35, 0.6, 0.9], 0.1), 16);
  I.contra('potted_plant_01', X - 3.25, F, 0); R.cuadro([X - 2.3, F - 0.03, 2.3], 0.6, 0.8);
  rotulo('LAVATE', 0.07, '#1e3a8a', X - 2.3, F - 0.06, 2.55, 0, 0.6);
  R.poner('wall_clock', [X + 0.6, F - 0.05, 3.0], 0, { centro: true });
  for (const x of [-1.8, 1.8]) I.tubo(X + x, 2.5, 3.68);
  I.luces(g, X, 2.0, 3.4, 14, F);
  pj({ ropa: 'bata', sombrero: 'pelo_largo_negro' }, { x: X + 1.7, y: 4.95, cara: 'normal' });
  pj({ ropa: 'traje_marron', sombrero: 'pelo_gris' }, { x: X - 1.6, y: 3.9, cara: 'triste', brazos: 'quieto' });
  SETS.push({ pos: [X + 0.1, -2.6, 1.75], look: [X, F, 1.55], foco: 6.6 });
}

// ============================== 4. ANDÉN de estación de tren ==============================
{ const g = en(new THREE.Group()); mundo.add(g); const X = 320, ZA = 1.05;                                   // ZA: alto del andén
  caja([30, 90, 0.2], [X, 25, -0.1], toon([0.45, 0.42, 0.38], 0.9));                                         // terreno / balasto
  caja([6.6, 90, ZA], [X + 3.3, 25, ZA / 2], liso([0.62, 0.60, 0.56], 0.85));                               // andén
  caja([0.35, 90, 0.01], [X + 0.35, 25, ZA + 0.005], toon([0.95, 0.80, 0.15], 0.7));                         // línea amarilla
  // vías: durmientes y rieles; piedras del balasto
  for (let y = -10; y < 70; y += 0.65) caja([2.6, 0.22, 0.12], [X - 2.2, y, 0.06], madera);
  for (const dx of [-0.72, 0.72]) caja([0.08, 90, 0.14], [X - 2.2 + dx, 25, 0.19], metal);
  R.suelo([X - 4, -10, X - 0.3, 70], { hojas: 0, papeles: 0.02, piedras: 6 });
  // techo del andén sobre columnas; cartel de la estación colgado y reloj de doble cara
  for (let y = -4; y < 40; y += 7) cil(0.11, 3.9, [X + 3.6, y, ZA + 1.95], toon([0.25, 0.35, 0.30], 0.7), 12);
  caja([6.2, 46, 0.12], [X + 3.0, 18, ZA + 3.95], chapa);
  const est = new THREE.Group(); est.position.set(X + 2.2, 9, ZA + 3.2); g.add(est);
  caja([2.8, 0.08, 0.6], [0, 0, 0], plano([0.97, 0.97, 0.95]), [0, 0, 0], est); caja([2.9, 0.06, 0.7], [0, 0.02, 0], toon([0.15, 0.25, 0.55], 0.7), [0, 0, 0], est);
  const te = texto('FLORES', 0.26, '#1c2f6b', { padre: est, ancho: 2.5 }); te.position.set(0, -0.05, 0);
  for (const dx of [-1.1, 1.1]) cil(0.015, 0.6, [X + 2.2 + dx, 9, ZA + 3.62], metal, 6);
  cil(0.3, 0.12, [X + 2.0, 17, ZA + 3.2], liso([0.1, 0.1, 0.1], 0.4), 24).rotation.x = Math.PI / 2;
  const caraR = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24).rotateX(Math.PI / 2), plano([0.97, 0.97, 0.95])); caraR.position.set(X + 2.0, 16.93, ZA + 3.2); g.add(caraR);
  // boletería al fondo del andén, banco, tacho; un tren esperando más adelante en la vía
  caja([0.3, 9, 3.4], [X + 6.45, 6, ZA + 1.7], pintada([0.95, 0.88, 0.70])); caja([0.1, 1.5, 0.9], [X + 6.28, 4.5, ZA + 1.6], vidrio);
  const bol = texto('BOLETERÍA', 0.14, '#7a2b1a', { ancho: 1.4 }); bol.position.set(X + 6.26, 4.5, ZA + 2.4); bol.rotation.z = rad(-90);
  R.poner('painted_wooden_bench', [X + 5.4, 8.5, ZA], rad(-90)); C.tacho(X + 5.5, 11.5, ZA);
  const tren = new THREE.Group(); tren.position.set(X - 2.2, 34, 0.25); g.add(tren);
  caja([2.9, 20, 3.3], [0, 0, 1.9], toon([0.85, 0.85, 0.82], 0.7), [0, 0, 0], tren); caja([2.95, 20, 0.55], [0, 0, 0.95], toon([0.18, 0.32, 0.65], 0.7), [0, 0, 0], tren);
  caja([2.6, 0.1, 1.0], [0, -10.02, 2.6], vidrio, [0, 0, 0], tren); for (let y = -8; y < 9; y += 2.2) caja([0.05, 1.3, 0.85], [1.47, y, 2.5], vidrio, [0, 0, 0], tren);
  for (const s of [-1, 1]) caja([0.5, 0.1, 0.2], [s * 0.9, -10.03, 1.4], liso([1, 0.95, 0.7], 0.3, [1, 0.9, 0.6], 1.6), [0, 0, 0], tren);
  R.suelo([X + 0.6, -10, X + 6.2, 45], { z: ZA, hojas: 0.4, papeles: 0.05, piedras: 0.2 });
  pj({ ropa: 'vestido_verde', sombrero: 'pelo_largo_rojo' }, { x: X + 1.4, y: 3.2, cara: 'sorpresa', brazos: 'senala', alto: ZA });
  pj({ ropa: 'traje', sombrero: 'bombin', extras: ['bigote'] }, { x: X + 3.0, y: 6.6, cara: 'serio', escala: 0.82, alto: ZA });
  SETS.push({ pos: [X + 1.8, -3.6, ZA + 1.7], look: [X + 0.5, 14, ZA + 1.6], foco: 7.0, sol: [0.25, -0.6, 0.8] });
}

// ============================== 5. ESQUINA de barrio con kiosco ==============================
{ const g = en(new THREE.Group()); mundo.add(g); const X = 400, AN = 3.4, VE = 2.4, XF = AN + VE;
  caja([2 * AN, 70, 0.2], [X, 20, -0.1], asfalto);
  for (const s of [-1, 1]) { caja([VE, 70, 0.25], [X + s * (AN + VE / 2), 20, 0.025], vereda); caja([0.15, 70, 0.27], [X + s * (AN + 0.07), 20, 0.03], gris); }
  caja([0.16, 6, 0.272], [X + AN + 0.07, 8, 0.031], toon([0.95, 0.80, 0.15], 0.7));                       // cordón pintado amarillo
  const mats = [pintada([1, 0.9, 0.75]), pintada([0.8, 0.9, 1]), pintada([1, 0.8, 0.8]), pintada([0.85, 1, 0.82]), ladrillo];
  C.fachada({ xp: X + XF, cara: 1, u0: -10, u1: 40, mats, alto: [4.6, 8], ancho: [7, 10], incendio: 0, propio: [[9.5, 12.5]] });
  C.fachada({ xp: X - XF, cara: -1, u0: -10, u1: 40, mats, alto: [4.6, 8], ancho: [7, 10], incendio: 0 });
  C.fachada({ yp: 40, cara: 0, u0: X - 14, u1: X + 14, mats, alto: [5, 9], incendio: 0 });
  // el kiosco: ventana con reja y golosinas, cartel pintado a mano
  const yk = 11; caja([0.12, 1.8, 1.3], [X + XF - 0.06, yk, 1.6], vidrio); C.ventana({ xp: X + XF, yp: 0, cara: 1, z: 0.15, mold: marco }, yk, 1.6, 1.8, 1.3, { planta: true });
  caja([0.55, 2.0, 0.08], [X + XF - 0.3, yk, 1.0], madera); for (let i = 0; i < 8; i++) caja([0.15, 0.18, 0.12], [X + XF - 0.35, yk - 0.8 + i * 0.22, 1.1], de(C.VIVOS));
  caja([0.08, 2.2, 0.55], [X + XF - 0.05, yk, 2.75], plano([0.98, 0.85, 0.20])); rotulo('Kiosco', 0.3, '#b71c1c', X + XF - 0.1, yk, 2.75, rad(-90), 1.9, 'mano');
  // la casa del kiosquero: puerta de chapa, ventana con reja, medidor de luz, farol y una maceta en la vereda
  const fK = { xp: X + XF, yp: 0, cara: 1, z: 0.15, mold: liso([0.85, 0.82, 0.76], 0.8) };
  caja([0.08, 1.25, 2.6], [X + XF - 0.04, yk - 2.2, 1.45], toon([0.20, 0.32, 0.28], 0.7)); caja([0.14, 1.45, 0.14], [X + XF - 0.07, yk - 2.2, 2.82], fK.mold);
  C.ventana(fK, yk + 2.4, 1.7, 1.2, 1.4, { planta: true });
  R.poner('power_box_01', [X + XF - 0.2, yk - 3.3, 1.5], rad(-90), { centro: true }); R.poner('industrial_wall_lamp', [X + XF - 0.15, yk - 1.4, 3.1], rad(-90), { centro: true });
  R.poner('potted_plant_02', [X + XF - 0.5, yk + 3.6, 0.15], 0);
  // vereda izquierda: árbol, poste de luz de madera con cables, canasto de basura en caño y una bici apoyada
  C.arbolVereda(X - AN - 0.8, 16, arbol, HOJA, g);
  cil(0.13, 7.5, [X - AN - 0.5, 3, 3.75], toon([0.38, 0.27, 0.17], 0.8), 10); caja([1.5, 0.1, 0.1], [X - AN - 0.5, 3, 7.0], madera);
  C.cables(X - AN - 0.5, X + XF, [3, 3.4], 6.9);
  cil(0.03, 1.1, [X - AN - 0.4, 6.0, 0.7], metal, 6); caja([0.5, 0.5, 0.45], [X - AN - 0.4, 6.0, 1.45], liso([0.1, 0.1, 0.1], 0.5));
  const bici = new THREE.Group(); bici.position.set(X - AN - 0.35, 8.1, 0.15); g.add(bici);
  for (const dy of [-0.55, 0.55]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 24).rotateY(Math.PI / 2), liso([0.05, 0.05, 0.05], 0.7)); r.position.set(0, dy, 0.4); bici.add(r); }
  caja([0.04, 1.05, 0.04], [0, 0, 0.62], toon([0.85, 0.15, 0.12], 0.7), [rad(-12), 0, 0], bici); caja([0.04, 0.04, 0.55], [0, -0.38, 0.62], toon([0.85, 0.15, 0.12], 0.7), [0, 0, 0], bici);
  caja([0.04, 0.55, 0.04], [0, -0.45, 0.92], metal, [0, 0, 0], bici); caja([0.16, 0.26, 0.05], [0, 0.32, 0.9], liso([0.08, 0.08, 0.08], 0.6), [0, 0, 0], bici);
  C.auto(X - AN + 1.0, 18, Math.PI, [0.20, 0.45, 0.62]); C.auto(X + AN - 1.0, 24, 0, [0.85, 0.85, 0.82]);
  R.suelo([X - AN + 0.1, -10, X + AN - 0.1, 40], { hojas: 0.8, papeles: 0.05, piedras: 0.3 });
  for (const s of [-1, 1]) R.suelo([X + s * (AN + VE / 2) - VE / 2, -10, X + s * (AN + VE / 2) + VE / 2, 40], { z: 0.15, hojas: 1.5, papeles: 0.05, piedras: 0.3 });
  pj({ ropa: 'buzo', sombrero: 'gorra_azul' }, { x: X + 2.4, y: 8.6, cara: 'feliz', brazos: 'senala', escala: 0.62, alto: 0.15 });
  pj({ ropa: 'delantal_cuero', sombrero: 'pelo_gris', extras: ['bigote'] }, { x: X + XF - 0.9, y: yk + 1.4, cara: 'canchero', brazos: 'jarras', alto: 0.15 });
  pj({ ropa: 'blusa_falda', sombrero: 'pelo_rodete_gris' }, { x: X - AN - 1.3, y: 14, cara: 'normal', escala: 0.82, alto: 0.15 });
  SETS.push({ pos: [X - 1.2, 1.0, 1.75], look: [X + 3.4, 12.5, 2.1], foco: 9.5, sol: [-0.3, -0.6, 0.8] });
}

C.listo();
window.DURATION = SETS.length;
const w = new THREE.Vector3(), desBase = L.post.uniforms.uK.value;
window.renderFrame = t => {
  const s = SETS[Math.max(0, Math.min(SETS.length - 1, Math.round(t)))];
  camera.position.set(...s.pos); camera.lookAt(mundo.localToWorld(w.set(...s.look)));
  L.zonaLuz(Math.round(s.look[0] / 4) * 4, Math.round(s.look[1] / 4) * 4);
  if (s.sol) L.luz.position.copy(L.luz.target.position).addScaledVector(w.set(...s.sol).normalize(), 70);
  L.post.uniforms.uFoco.value = s.foco; L.post.uniforms.uK.value = desBase * 0.5;
  for (const [p, pose] of personas) p.posar(pose);
  L.scene.updateMatrixWorld(); L.render();
};
window.renderFrame(0); window.ready = true;
