// Demo de escenarios llenos (23-dic): 6 lugares distintos con relleno(), encuadrados como las tomas verticales.
// node capture.mjs --page escenarios_demo.html --stills 0 1 2 3 4 5   (0 ciudad, 1 living, 2 almacén, 3 oficina, 4 taller, 5 plaza)
import * as THREE from 'three';
import { crearEscenario, rad, POSES } from '/lib/look2d.js';
import { decorado, relleno, OBJETOS as OBJ } from '/lib/look2d_kit.js';
import { rng } from '/lib/kit.js';

const L = await crearEscenario();
const { mundo, camera, caja, cil, liso, toon, plano, texto, traer, personaje, en } = L;
const azar = rng(23), entre = (a, b) => a + (b - a) * azar(), de = l => l[Math.floor(azar() * l.length)];
const [asfalto, vereda, ladrillo, revoque, tablas, chapa, fabrica, adoquin] = await Promise.all([
  L.pbr('asphalt_02', 0.5), L.pbr('cobblestone_01', 1.4, [0.82, 0.80, 0.78]), L.pbr('brick_wall_001', 0.6), L.pbr('beige_wall_001', 0.5),
  L.pbr('brown_planks_05', 0.8), L.pbr('corrugated_iron', 0.6), L.pbr('factory_wall', 0.4), L.pbr('cobblestone_01', 1.0)]);
const revoques = [[1, 0.85, 0.7], [0.75, 0.85, 1], [1, 0.75, 0.75], [0.85, 1, 0.8], [1, 1, 1]].map(t => { const m = revoque.clone(); m.color.setRGB(...t); return m; });
const marco = liso([0.10, 0.10, 0.12], 0.5), vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25), blanco = plano([0.92, 0.92, 0.9]);
const madera = liso([0.35, 0.20, 0.10], 0.6), maderaC = liso([0.62, 0.42, 0.24], 0.6), metal = liso([0.45, 0.47, 0.5], 0.35), gris = liso([0.3, 0.31, 0.33], 0.8);
const VIVOS = [[0.85, 0.15, 0.12], [0.12, 0.40, 0.80], [0.95, 0.75, 0.10], [0.15, 0.60, 0.30], [0.90, 0.45, 0.10], [0.60, 0.20, 0.55], [0.95, 0.95, 0.92]].map(c => toon(c, 0.7));
const { ventana, arbol, HOJA, mecer } = decorado(L, { marco, vidrio, repisa: marco }, 4);
await L.cargarPiezas();
const R = await relleno(L, ['calle', 'casa', 'negocio', 'oficina', 'taller'], 9);
await L.cargarObjetos(['rollershutter_door']);
const tope = id => L.medida(id).max.y - L.medida(id).min.y;              // alto real (para apoyar cosas encima)

/** Ventana en una pared que mira a -y (hacia la cámara). */
function ventanaY(x, y, z, w, h) {
  caja([w + 0.16, 0.12, h + 0.16], [x, y, z], marco); caja([w, 0.06, h], [x, y - 0.04, z], vidrio);
  caja([0.05, 0.08, h], [x, y - 0.06, z], marco); caja([w, 0.08, 0.05], [x, y - 0.06, z], marco);
  caja([w + 0.3, 0.3, 0.08], [x, y - 0.12, z - h / 2 - 0.1], marco);
}
/** Frente de negocio en la pared x = xp (cara 1 mira a -x): vidriera, toldo y cartel. */
function negocioX(xp, y, cara, nombre, col) {
  caja([0.1, 3.2, 2.2], [xp - cara * 0.05, y, 1.3], vidrio); caja([0.14, 3.4, 0.14], [xp - cara * 0.07, y, 2.45], marco);
  caja([1.1, 3.6, 0.08], [xp - cara * 0.55, y, 2.85], col, [0, rad(cara * 18), 0]);
  caja([0.12, 3.4, 0.6], [xp - cara * 0.06, y, 3.4], blanco);
  const t = texto(nombre, 0.32, '#1e1428'); t.position.set(xp - cara * 0.14, y, 3.4); t.rotation.z = rad(cara * -90);
  for (let i = 0; i < 6; i++) caja([0.25, 0.3, 0.35], [xp - cara * 0.35, y - 1.2 + i * 0.48, 0.55], de(VIVOS));      // cosas en la vidriera
}
const personas = [];
const pj = (o, pose) => { const p = personaje(o); personas.push([p, pose]); return p; };
const SETS = [];

// ============================== 0. CIUDAD: avenida céntrica ==============================
{ const g = en(new THREE.Group()); mundo.add(g); const X = 0;
  caja([12, 70, 0.2], [X, 12, -0.1], asfalto);
  for (let y = -12; y < 46; y += 4) caja([0.15, 2, 0.01], [X, y, 0.004], blanco);
  for (let x = -5; x <= 5; x += 1.1) caja([0.55, 3, 0.01], [X + x, 3, 0.005], blanco);                 // senda peatonal
  for (const s of [-1, 1]) { caja([4, 70, 0.25], [X + s * 8, 12, 0.025], vereda); caja([0.15, 70, 0.27], [X + s * 6.05, 12, 0.03], gris); }
  // edificios a los dos lados: planta baja con negocios, pisos con ventanas
  const NEG = ['FARMACIA', 'KIOSCO', 'PANADERÍA', 'FERRETERÍA', 'PIZZERÍA', 'LIBRERÍA', 'BAZAR', 'CAFÉ'];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const y = -8 + i * 8, h = entre(11, 24), xp = X + s * 10, m = de([...revoques, ladrillo, ladrillo]);
    caja([8, 7.8, h], [xp + s * 4, y, h / 2], m); caja([8.3, 8.1, 0.4], [xp + s * 4, y, h + 0.2], marco);
    negocioX(xp, y - 1.6, s, NEG[(i * 2 + (s > 0)) % NEG.length], de(VIVOS));
    caja([0.12, 1.4, 2.5], [xp - s * 0.06, y + 2.2, 1.25], madera);                                        // puerta del edificio
    for (let z = 5.4; z < h - 1.5; z += 3.1) for (const dy of [-2.6, 0, 2.6]) ventana(xp, y + dy, z, 1.4, 1.8, s);
    if (azar() < 0.6) R.poner('exterior_aircon_unit', [xp - s * 0.35, y + entre(-2, 2), entre(6, 9)], rad(s * -90), {});
  }
  // al fondo: más edificios mirando a la cámara y un horizonte
  for (let i = -2; i <= 2; i++) { const h = entre(16, 30), x = X + i * 9, m = de([...revoques, fabrica]);
    caja([8.6, 6, h], [x, 52, h / 2], m); for (let z = 3; z < h - 2; z += 3.2) for (const dx of [-2.6, 0, 2.6]) ventanaY(x + dx, 48.94, z, 1.4, 1.8); }
  for (let i = -5; i <= 5; i++) { const h = entre(25, 50); caja([10, 8, h], [X + i * 11, 75 + entre(0, 10), h / 2], de([fabrica, ...revoques])); }
  // semáforo (luces que brillan), parada de colectivo y kiosco de diarios
  cil(0.07, 4.2, [X + 6.4, 1, 2.1], marco); caja([0.4, 0.35, 1.1], [X + 6.4, 0.85, 4.0], marco);
  [[1, 0.1, 0.05], [1, 0.7, 0.05], [0.1, 1, 0.3]].forEach((c, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), liso(c, 0.4, c, i === 2 ? 2.5 : 0.15)); b.position.set(X + 6.4, 0.66, 4.35 - i * 0.34); g.add(b); });
  for (const y of [6, 9]) cil(0.05, 2.5, [X - 6.6, y, 1.4], metal); caja([1.6, 3.6, 0.08], [X - 7.2, 7.5, 2.65], vidrio); caja([1.5, 3.4, 0.1], [X - 7.6, 7.5, 1.4], vidrio);
  R.poner('painted_wooden_bench', [X - 7.4, 7.5, 0.15], rad(90));
  caja([1.6, 2.2, 2.1], [X + 7.6, 15, 1.2], toon([0.12, 0.35, 0.22], 0.7)); caja([2.0, 2.6, 0.1], [X + 7.4, 15, 2.35], toon([0.85, 0.15, 0.12], 0.7));
  for (let i = 0; i < 10; i++) caja([0.05, 0.3, 0.4], [X + 6.78, 14.1 + i * 0.2, 1.1 + (i % 2) * 0.45], de(VIVOS));
  R.fila('calle', [X + 6.15, -14], [X + 6.15, 44], { rot: rad(90), z: 0.15, cada: [3, 6], prob: 0.5, postes: 9, libre: [[X + 6.4, 1, 1], [X + 7.4, 15, 1.6]] });
  R.fila('calle', [X - 6.15, 44], [X - 6.15, -14], { rot: rad(-90), z: 0.15, cada: [3, 6], prob: 0.5, postes: 9, libre: [[X - 7, 7.5, 2.2]] });
  R.suelo([X - 5.9, -14, X + 5.9, 46], { hojas: 0.6, papeles: 0.08, piedras: 0.25 });
  for (const s of [-1, 1]) R.suelo([X + s * 8 - 2, -14, X + s * 8 + 2, 46], { z: 0.15, hojas: 1, papeles: 0.1, piedras: 0.4 });
  R.poner('water_manhole_cover', [X + 2.4, 9, 0], 0);
  pj({ ropa: 'traje', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato' }, { x: X + 1.2, y: 3.2, cara: 'sorpresa', brazos: 'abierto' });
  pj({ ropa: 'vestido_verde', sombrero: 'pelo_largo_rojo', manos: 'mano_clara', calzado: 'zapato' }, { x: X - 1.0, y: 4.4, cara: 'feliz', brazos: 'senala' });
  pj({ ropa: 'remera', sombrero: 'gorra_azul', manos: 'mano_clara', calzado: 'zapato' }, { x: X - 7.0, y: 8.6, cara: 'serio', escala: 0.82 });
  SETS.push({ pos: [X + 0.6, -5.2, 1.9], look: [X - 0.2, 8, 3.4], foco: 8.6 });
}

// ---- interiores: en vertical se ve la pared del fondo y sus esquinas; el cuarto es poco profundo para que la llene ----
/** Cuarto abierto hacia la cámara: piso de y0 a F (cara de la pared del fondo), paredes a ±an/2, techo a alto. */
function cuarto(X, an, F, alto, pared, techo, y0 = -3) {
  caja([an, 0.3, alto], [X, F + 0.15, alto / 2], pared);
  for (const s of [-1, 1]) caja([0.3, F - y0, alto], [X + s * (an / 2 + 0.15), (F + y0) / 2, alto / 2], pared);
  caja([an + 0.6, F - y0, 0.2], [X, (F + y0) / 2, alto + 0.1], techo);
  caja([an, 0.05, 0.12], [X, F - 0.02, 0.06], madera);                                                     // zócalo
}
/** Piso de baldosas (dos colores alternados). */
function baldosas(X, an, y0, y1, lado, c1, c2) {
  const a = toon(c1, 0.85), b = toon(c2, 0.85);
  for (let x = -an / 2; x < an / 2 - 0.01; x += lado) for (let y = y0; y < y1 - 0.01; y += lado)
    caja([lado - 0.012, lado - 0.012, 0.02], [X + x + lado / 2, y + lado / 2, 0.01], (Math.round((x + an) / lado) + Math.round((y - y0) / lado)) % 2 ? a : b);
}
const fondoDe = id => (L.medida(id).max.z - L.medida(id).min.z) * ((OBJ[id] || {}).alto ? OBJ[id].alto / tope(id) : 1);
/** Contra la pared del fondo (cara en y = F), mirando a cámara. */
const contra = (id, x, F, z = 0) => R.poner(id, [x, F - fondoDe(id) / 2 - 0.03, z], 0);
// adentro no llega el sol: una luz alumbra la pared del fondo (si no, las paredes se ven marrones) y otra el frente
const luzCalida = (g, x, y, z, i = 20, F = y + 3) => { for (const [yy, k] of [[y, i], [F - 1.6, i * 1.8]]) { const l = new THREE.PointLight(0xffe4bd, k, 0, 2); l.position.set(x, yy, z - 0.3); g.add(l); } };

// ============================== 1. LIVING de una casa ==============================
{ const g = en(new THREE.Group()); mundo.add(g); const X = 80, F = 5.5, P = revoque.clone(); P.color.setRGB(1, 0.93, 0.80);
  caja([6.4, 9, 0.2], [X, 1, -0.1], tablas); cuarto(X, 6, F, 2.8, P, plano([0.93, 0.90, 0.84], false));
  caja([3.2, 2.2, 0.02], [X - 0.4, 3.0, 0.01], toon([0.62, 0.18, 0.15], 0.8)); caja([2.8, 1.8, 0.025], [X - 0.4, 3.0, 0.012], toon([0.88, 0.74, 0.50], 0.8));
  ventanaY(X + 1.0, F - 0.01, 1.65, 1.5, 1.2); for (const dx of [-1.0, 1.0]) caja([0.35, 0.08, 1.9], [X + 1.0 + dx, F - 0.12, 1.75], VIVOS[1]);
  caja([1.8, 0.06, 0.06], [X + 1.0, F - 0.1, 2.5], marco);
  contra('sofa_02', X - 1.4, F); for (const [dx, z, w, h] of [[-2.0, 1.75, 0.5, 0.65], [-1.3, 1.85, 0.7, 0.5], [-0.6, 1.7, 0.45, 0.45]]) R.cuadro([X + dx, F - 0.03, z], w, h);
  contra('wooden_bookshelf_worn', X + 2.4, F); contra('potted_plant_02', X - 2.6, F);
  R.poner('CoffeeTable_01', [X - 0.9, 3.4, 0], 0); R.sobre('casa', [X - 0.9, 3.4, tope('CoffeeTable_01')], 0.9, 0, { prob: 1 });
  R.poner('ClassicNightstand_01', [X + 2.65, 3.6, 0], rad(-90)); R.poner('Television_01', [X + 2.65, 3.6, tope('ClassicNightstand_01')], rad(-110));
  R.poner('Rockingchair_01', [X - 2.3, 3.4, 0], rad(50)); R.poner('wall_clock', [X + 2.97, 2.6, 2.0], rad(-90), { centro: true });
  R.techo('ceiling_fan', [X - 0.3, 3.2, 2.5]); luzCalida(g, X, 2.0, 2.5, 14, F);
  pj({ ropa: 'blusa_falda', sombrero: 'pelo_rodete_marron', manos: 'mano_clara', calzado: 'zapato' }, { x: X + 0.75, y: 2.1, cara: 'enojado', brazos: 'jarras' });
  pj({ ropa: 'buzo', sombrero: 'pelo_rubio', manos: 'mano_clara', calzado: 'zapato' }, { x: X - 0.45, y: 2.5, cara: 'triste', escala: 0.6 });
  SETS.push({ pos: [X + 0.35, -2.3, 1.5], look: [X, F, 1.2], foco: 4.5 });
}

// ============================== 2. ALMACÉN de barrio ==============================
{ const g = en(new THREE.Group()); mundo.add(g); const X = 160, F = 5.5, P = revoque.clone(); P.color.setRGB(0.85, 1, 0.82);
  baldosas(X, 6.4, -3, F, 0.5, [0.92, 0.86, 0.72], [0.55, 0.22, 0.16]); cuarto(X, 6.4, F, 3.2, P, plano([0.85, 0.83, 0.78], false));
  caja([6.2, 0.08, 2.9], [X, F - 0.04, 1.45], madera);                                                      // estantería del fondo, llena
  for (const z of [0.3, 0.9, 1.5, 2.1, 2.7]) { caja([6.1, 0.55, 0.05], [X, F - 0.33, z], maderaC);
    for (let x = -2.95; x < 2.95; x += entre(0.15, 0.27)) { const k = azar(), c = de(VIVOS), y = F - 0.33;
      if (k < 0.4) cil(0.07, 0.22, [X + x, y, z + 0.14], c, 12); else if (k < 0.75) caja([0.16, 0.12, 0.3], [X + x, y, z + 0.18], c);
      else { cil(0.04, 0.3, [X + x, y, z + 0.18], liso([0.12, 0.38, 0.18], 0.2), 10); cil(0.016, 0.06, [X + x, y, z + 0.36], c, 8); } } }
  for (let x = -3.05; x <= 3.06; x += 1.525) caja([0.06, 0.6, 2.9], [X + x, F - 0.33, 1.45], madera);
  caja([4.4, 0.06, 0.55], [X, F - 0.62, 3.0], madera); const cartel = texto('ALMACÉN DON TITO', 0.3, '#f3e2b8'); cartel.position.set(X, F - 0.66, 3.0);
  caja([3.6, 0.9, 1.0], [X, 3.0, 0.5], maderaC); caja([3.8, 1.0, 0.06], [X, 3.0, 1.03], madera);          // mostrador
  for (let i = 0; i < 5; i++) caja([0.6, 0.04, 0.5], [X - 1.4 + i * 0.7, 2.49, 0.55], de(VIVOS));             // frente con chapas pintadas
  R.sobre('negocio', [X, 3.0, 1.06], 3.4, 0, { prob: 1, cada: [0.08, 0.25] });
  R.poner('steel_frame_shelves_01', [X - 2.75, 3.9, 0], rad(90)); R.poner('Shelf_01', [X + 2.85, 3.9, 0], rad(-90));
  for (const z of [0.5, 1.1, 1.7]) for (let i = 0; i < 4; i++) caja([0.3, 0.3, 0.3], [X - 2.75, 3.4 + i * 0.32, z + 0.1], de(VIVOS));
  R.poner('standing_chalkboard_01', [X + 2.0, 1.6, 0], rad(-25)); const of = texto('OFERTA', 0.12, '#ffffff'); of.position.set(X + 2.02, 1.55, 1.05); of.rotation.z = rad(-25);
  R.poner('Barrel_01', [X - 2.3, 0.6, 0], 0.4); R.poner('wooden_crate_02', [X - 1.6, 0.2, 0], 0.3); R.poner('cardboard_box_01', [X - 1.6, 0.2, tope('wooden_crate_02')], 0.8);
  for (const x of [-1.2, 1.2]) { R.techo('hanging_industrial_lamp', [X + x, 3.0, 2.75]);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), liso([1, 0.9, 0.7], 0.4, [1, 0.85, 0.6], 2)); b.position.set(X + x, 3.0, 2.45); g.add(b); }
  luzCalida(g, X, 2.0, 2.9, 18, F);
  pj({ ropa: 'delantal_cuero', sombrero: 'pelo_gris', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' }, { x: X + 0.3, y: 3.75, cara: 'canchero', brazos: 'saludo' });
  pj({ ropa: 'camisa', sombrero: 'gorra_marron', manos: 'mano_clara', calzado: 'zapato' }, { x: X - 0.9, y: 1.7, cara: 'normal', brazos: 'senala' });
  SETS.push({ pos: [X + 0.4, -2.5, 1.65], look: [X, F, 1.45], foco: 4.3 });
}

// ============================== 3. OFICINA ==============================
{ const g = en(new THREE.Group()); mundo.add(g); const X = 240, F = 5.5, P = revoque.clone(); P.color.setRGB(0.95, 0.96, 1);
  baldosas(X, 7, -3, F, 0.6, [0.30, 0.33, 0.40], [0.26, 0.29, 0.35]); cuarto(X, 7, F, 2.9, P, plano([0.92, 0.92, 0.9], false));
  for (const [x, y] of [[-1.6, 1.2], [1.6, 1.2], [-1.6, 3.6], [1.6, 3.6]]) { caja([1.3, 0.45, 0.05], [X + x, y, 2.78], liso([1, 1, 1], 0.3, [1, 1, 0.97], 1.4)); caja([1.4, 0.55, 0.04], [X + x, y, 2.8], metal); }
  for (const x of [-2.4, 2.4]) ventanaY(X + x, F - 0.01, 1.7, 1.5, 1.4);
  caja([2.0, 0.05, 1.15], [X, F - 0.03, 1.65], plano([0.97, 0.97, 0.97])); caja([2.1, 0.04, 1.25], [X, F - 0.01, 1.65], metal);
  const meta = texto('METAS 2027', 0.13, '#1e3a8a'); meta.position.set(X, F - 0.07, 2.02);
  [[-0.6, 0.45, 0.5], [-0.2, 0.45, 0.8], [0.2, 0.45, 1.0], [0.6, 0.45, 0.4]].forEach(([dx, w, h], i) => caja([w * 0.5, 0.03, h * 0.6], [X + dx, F - 0.07, 1.2 + h * 0.3], VIVOS[i]));
  contra('drawer_cabinet', X - 3.0, F); contra('steel_frame_shelves_01', X + 3.0, F);
  for (const z of [0.4, 1.0, 1.6]) for (let i = 0; i < 5; i++) caja([0.08, 0.28, 0.32], [X + 2.6 + i * 0.18, F - 0.3, z + 0.12], de([VIVOS[1], VIVOS[6], VIVOS[0]]));
  R.poner('wall_clock', [X + 1.3, F - 0.05, 2.45], 0, { centro: true }); R.cuadro([X - 1.3, F - 0.03, 2.15], 0.5, 0.35); luzCalida(g, X, 2.0, 2.7, 12, F);
  for (const x of [-1.8, 1.8]) { R.poner('metal_office_desk', [X + x, 4.2, 0], 0); R.sobre('oficina', [X + x, 4.2, tope('metal_office_desk')], 1.3, 0, { prob: 1 });
    R.poner('SchoolChair_01', [X + x, 4.95, 0], Math.PI + entre(-0.3, 0.3)); }
  R.poner('potted_plant_01', [X + 2.4, -0.3, 0], 0); R.poner('cardboard_box_01', [X - 2.5, 0.4, 0], 0.5);
  pj({ ropa: 'traje_marron', sombrero: 'pelo_gris', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato_marron' }, { x: X + 0.45, y: 2.4, cara: 'enojado', brazos: 'senala' });
  pj({ ropa: 'camisa', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato' }, { x: X - 0.9, y: 2.1, cara: 'sorpresa', brazos: 'abierto' });
  pj({ ropa: 'blusa_falda', sombrero: 'pelo_largo_negro', manos: 'mano_clara', calzado: 'zapato' }, { x: X + 1.8, y: 4.85, cara: 'serio', escala: 0.8 });
  SETS.push({ pos: [X + 0.4, -2.4, 1.6], look: [X, F, 1.35], foco: 4.6 });
}

// ============================== 4. TALLER mecánico ==============================
{ const g = en(new THREE.Group()); mundo.add(g); const X = 320, F = 6;
  caja([8.4, 10, 0.2], [X, 1, -0.1], liso([0.36, 0.36, 0.35], 0.9)); cuarto(X, 8, F, 3.6, chapa, liso([0.12, 0.11, 0.10], 0.9));
  for (let y = -2; y < F; y += 1.6) caja([8, 0.18, 0.25], [X, y, 3.42], liso([0.14, 0.09, 0.05], 0.9));    // vigas
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(entre(0.2, 0.7), 20), new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.25, transparent: true, opacity: entre(0.4, 0.75) }));
    m.position.set(X + entre(-3.5, 3.5), entre(0, 5), 0.004); m.receiveShadow = true; g.add(m); }
  traer('rollershutter_door', [X - 1.9, F - 0.35, 0], 0, 1.05);
  caja([2.8, 0.8, 0.08], [X + 2.3, F - 0.45, 0.95], madera); for (const dx of [-1.3, 1.3]) caja([0.08, 0.7, 0.9], [X + 2.3 + dx, F - 0.45, 0.45], madera);
  caja([2.8, 0.05, 1.3], [X + 2.3, F - 0.04, 1.85], liso([0.5, 0.4, 0.28], 0.8));
  for (let i = 0; i < 9; i++) caja([0.06, 0.04, entre(0.25, 0.5)], [X + 1.1 + i * 0.3, F - 0.08, 1.9], de([metal, VIVOS[0], VIVOS[2]]));
  R.sobre('taller', [X + 2.3, F - 0.45, 0.99], 2.4, 0, { prob: 0 });
  for (const [x, y] of [[-3.5, 5.3], [-3.3, 4.5], [3.5, 3.8]]) R.poner('Barrel_01', [X + x, y, 0], entre(0, 6));
  let z = 0; for (let i = 0; i < 4; i++) { R.poner('old_tyre', [X - 1.7, 1.3, z], entre(0, 6)); z += 0.2; }      // pila de cubiertas (en vertical solo entra lo de |x| < ~2)
  R.poner('Barrel_01', [X + 1.8, 1.9, 0], 1.2); R.poner('metal_trash_can', [X + 2.3, 4.2, 0], 0.5);
  R.poner('hand_truck', [X + 3.2, 1.0, 0], rad(-60)); R.poner('wooden_crate_01', [X + 3.4, 5.2, 0], 0.2); R.poner('power_box_01', [X - 0.4, F - 0.2, 1.5], 0, { centro: true });
  R.poner('industrial_wall_lamp', [X + 0.3, F - 0.15, 2.9], 0, { centro: true });
  for (const x of [-1.6, 1.6]) { R.techo('hanging_industrial_lamp', [X + x, 2.8, 2.95]);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), liso([1, 0.95, 0.8], 0.4, [1, 0.9, 0.7], 2)); b.position.set(X + x, 2.8, 2.65); g.add(b); }
  luzCalida(g, X, 1.0, 2.6, 8, F);
  R.suelo([X - 3.9, -2, X + 3.9, F - 0.1], { hojas: 0, papeles: 0.04, piedras: 1.2 });
  pj({ ropa: 'mameluco', sombrero: 'gorra_gris', manos: 'mano_clara', calzado: 'bota' }, { x: X + 0.7, y: 2.8, cara: 'canchero', brazos: 'jarras' });
  pj({ ropa: 'remera_celeste', sombrero: 'pelo_marron', manos: 'mano_clara', calzado: 'zapato' }, { x: X - 0.7, y: 2.4, cara: 'triste', brazos: 'abierto' });
  SETS.push({ pos: [X + 0.4, -2.4, 1.7], look: [X, F, 1.4], foco: 5.0 });
}

// ============================== 5. PLAZA del pueblo ==============================
{ const g = en(new THREE.Group()); mundo.add(g); const X = 400;
  caja([40, 50, 0.2], [X, 12, -0.1], toon([0.30, 0.55, 0.16], 0.72));
  caja([3, 50, 0.06], [X, 12, 0.03], adoquin); caja([40, 3, 0.061], [X, 8, 0.031], adoquin);
  cil(2.2, 0.5, [X, 8, 0.25], gris, 32); cil(2.0, 0.08, [X, 8, 0.46], liso([0.15, 0.35, 0.5], 0.05, [0.1, 0.25, 0.4], 0.3), 32);
  cil(0.35, 1.4, [X, 8, 0.9], gris, 16); cil(0.9, 0.15, [X, 8, 1.6], gris, 24); cil(0.2, 0.7, [X, 8, 1.95], gris, 12);
  for (const [x, y, r] of [[-3.2, 6.0, 90], [3.2, 6.0, -90], [-3.2, 11.5, 90], [3.2, 11.5, -90], [-1.6, 13.5, 180]]) R.poner('painted_wooden_bench', [X + x, y, 0], rad(r));
  for (const [x, y] of [[-6, 2], [6, 3], [-7, 13], [7, 14], [-4, 20], [4, 22], [-9, 8], [9, 9]]) arbol(X + x, y, entre(4.5, 6.5), HOJA, g);
  for (const [x, y] of [[-1.9, 3], [1.9, 3], [-1.9, 14], [1.9, 14]]) R.poner('street_lamp_01', [X + x, y, 0], 0);
  for (const [x, y] of [[-4.5, 9.5], [4.5, 9.5]]) R.poner('planter_box_02', [X + x, y, 0], rad(90));
  R.poner('metal_trash_can', [X + 2.0, 6.2, 0], 0.4);
  for (let i = -3; i <= 3; i++) { const h = entre(6, 9), x = X + i * 6.5; caja([6.2, 5, h], [x, 30, h / 2], de(revoques)); caja([6.5, 5.3, 0.3], [x, 30, h + 0.15], ladrillo);
    for (const dx of [-1.8, 1.8]) { ventanaY(x + dx, 27.44, 2, 1.2, 1.5); if (h > 7) ventanaY(x + dx, 27.44, 5, 1.2, 1.5); } }
  const igl = new THREE.Group(); g.add(igl); caja([6, 6, 12], [X + 2, 37, 6], revoques[0]); cil(1.6, 3, [X + 2, 37, 13.5], revoques[0], 8); caja([0.2, 0.2, 2], [X + 2, 37, 16], marco);
  R.suelo([X - 1.4, -10, X + 1.4, 30], { hojas: 4, papeles: 0.04, piedras: 1 }); R.suelo([X - 15, 6.6, X + 15, 9.4], { hojas: 4, papeles: 0.04, piedras: 1 });
  R.suelo([X - 12, -6, X + 12, 26], { z: 0, hojas: 1.2, papeles: 0, piedras: 0 });
  pj({ ropa: 'vestido', sombrero: 'pelo_largo_rubio', manos: 'mano_clara', calzado: 'zapato' }, { x: X - 0.5, y: 3.4, cara: 'sonrisa', brazos: 'saludo' });
  pj({ ropa: 'traje', sombrero: 'bombin', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato_marron' }, { x: X + 3.0, y: 6.3, cara: 'serio', escala: 0.8 });
  pj({ ropa: 'buzo', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato' }, { x: X + 0.9, y: 4.6, cara: 'feliz', brazos: 'ARRIBA', escala: 0.6 });
  SETS.push({ pos: [X + 0.6, -5.5, 2.0], look: [X, 8, 2.2], foco: 9.0 });
}

window.DURATION = SETS.length;
const w = new THREE.Vector3(), desBase = L.post.uniforms.uK.value;
window.renderFrame = t => {
  const s = SETS[Math.max(0, Math.min(SETS.length - 1, Math.round(t)))];
  camera.position.set(...s.pos); camera.lookAt(mundo.localToWorld(w.set(...s.look)));
  L.zonaLuz(Math.round(s.look[0] / 4) * 4, Math.round(s.look[1] / 4) * 4);
  L.post.uniforms.uFoco.value = s.foco; L.post.uniforms.uK.value = desBase * 0.5;            // plano general: que se lea el lugar
  for (const [p, pose] of personas) p.posar({ ...pose, brazos: pose.brazos === 'ARRIBA' ? [[[-0.27, 1.02], [-0.64, 1.16], [-0.56, 1.62]], [[0.27, 1.02], [0.64, 1.16], [0.56, 1.62]]] : pose.brazos });
  mecer(t); scene.updateMatrixWorld(); L.render();
};
const scene = L.scene;
window.renderFrame(0); window.ready = true;
