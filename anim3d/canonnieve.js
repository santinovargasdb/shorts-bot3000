// "Le dispararon CAÑONAZOS a una montaña… y la ruta quedó a salvo" (faceless, lote 5). Pasado al look nuevo el 23-dic-2026
// (fondo 3D + personajes 2D, lib/look2d.js) sin tocar guion, voz ni tiempos. Coordenadas de Blender: x derecha, y fondo, z arriba.
// Decorados, lado a lado en x:
//   MONTAÑA (0): la ruta nevada que va hacia la montaña, el obús verde oliva con bolsas de arena, la caseta de control,
//                la barrera "CERRADO", el camión del camionero y la montaña grande donde caen los disparos.
//   1910 (200):  de noche, la cuadrilla palea las vías junto a la locomotora; la avalancha baja de la ladera de enfrente;
//                después quedan la cruz del "58" y una pala (tragedia real: sin cuerpos ni humor).
//   TÚNEL (400): el tren entra en el portal de piedra y arriba, en la cornisa, pasa la ruta con autos.
//   CORTE (600): la ladera cortada, capa sobre capa, la capa floja; los autos de abajo.
//   CASAS (800): la analogía: un vecino barre la nieve del techo; el techo de al lado se viene abajo.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01, win } from '/lib/kit.js';
import { efectos, back, popIn, hop, settle, vivo, camina, ARRIBA, TAPA, OIDOS, ENCOGE, ACERCA } from '/lib/look2d_kit.js';
import { kitCiudad } from '/lib/look2d_ciudad.js';

const k = await montar('canonnieve', { sol: { rx: -46, rz: 152, energia: 6.2, color: [1.0, 0.94, 0.84] } });
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, scene, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(42), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const NX = 200, TX = 400, CX = 600, HX = 800;

// ---------- tiempos ----------
const disp1T = at('disparan', c[1]), cuidT = at('cuidan', c[1]);
const frenaT = at('frena', c[2]), gritaT = at('grita', c[2]), tirarT = at('tirar', c[2]);
const esoT = at('eso', c[3]);
const pasoT = at('paso', c[4]), matoT = at('mato', c[4]);
const cuadT = at('cuadrilla', c[5]), avT = at('avalancha', c[5]), viasT = at('vias', c[5]);
const laderaT = at('ladera', c[6]), bajoT = at('bajo', c[6]);
const tunelT = at('tunel', c[7]), mont7T = at('montana', c[7]);
const capaT = at('capa', c[8]), sobreT = at('sobre', c[8]), capa2T = at('capa', sobreT), algunaT = at('alguna', c[8]), flojaT = at('floja', c[8]);
const sueltaT = at('suelta', c[9]), llevaT = at('lleva', c[9]);
const cierranT = at('cierran', c[10]), apuntT = at('apuntan', c[10]), disp10T = at('disparan', c[10]);
const bajanT = at('bajan', c[11]), abajo11T = at('abajo', c[11]);
const techoT = at('techo', c[12]), escobaT = at('escoba', c[12]), antesT = at('antes', c[12]), enteroT = at('entero', c[12]);
const rompeT = at('rompe', c[13]), dejaT = at('deja', c[13]), grande13T = at('grande', c[13]);
const canadaT = at('canada', c[14]), milT = at('mil', c[14]), obusesT = at('obuses', c[14]);

const onM = t => t < c[4] || (t >= c[10] && t < c[12]) || t >= c[14];
const onN = t => t >= c[4] && t < c[7];
const onT = t => t >= c[7] && t < c[8];
const onC = t => (t >= c[8] && t < c[10]) || (t >= c[13] && t < c[14]);
const onH = t => t >= c[12] && t < c[13];

// ---------- materiales ----------
const [asfalto, chapa, tablas, piedra, revoqueA, revoqueB, ladrillo] = await Promise.all([
  L.pbr('asphalt_02', 0.35, [0.85, 0.86, 0.9]), L.pbr('corrugated_iron', 0.5, [0.55, 0.62, 0.48]), L.pbr('brown_planks_05', 0.6),
  L.pbr('cobblestone_01', 0.45, [0.78, 0.76, 0.74]), L.pbr('beige_wall_001', 0.35, [1.25, 0.95, 0.7]), L.pbr('beige_wall_001', 0.35, [0.75, 0.9, 1.15]),
  L.pbr('brick_wall_001', 0.5, [1.2, 1.05, 0.95])]);
await Promise.all([L.cargarPiezas(),
  L.cargarObjetos(['old_military_crate', 'Barrel_01', 'wooden_crate_01', 'street_lamp_01', 'modular_electricity_poles', 'power_box_01', 'wooden_barrels_01', 'potted_plant_04'])]);
const nieve = liso([0.80, 0.84, 0.93], 0.9), nieveT = toon([0.93, 0.96, 1.0], 0.8);
const amarillo = plano([0.95, 0.75, 0.10]), blancoP = plano([0.92, 0.92, 0.9]);
const OL = toon([0.27, 0.33, 0.14], 0.62), OLD = toon([0.17, 0.21, 0.09], 0.62), negro = toon([0.06, 0.06, 0.07], 0.7), gris = toon([0.50, 0.52, 0.55], 0.7);
const rojoT = toon([0.80, 0.10, 0.08], 0.7), blancoT = toon([0.95, 0.95, 0.93], 0.8), amarT = toon([0.98, 0.78, 0.10], 0.75), crema = toon([0.96, 0.90, 0.72], 0.82);
const arena = toon([0.66, 0.55, 0.36], 0.7), latón = toon([0.85, 0.62, 0.22], 0.7), madera = toon([0.42, 0.26, 0.13], 0.65);
const marco = liso([0.10, 0.10, 0.12], 0.5), vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25), metal = liso([0.45, 0.47, 0.5], 0.35);
const faro = liso([1, 0.95, 0.8], 0.3, [1, 0.92, 0.7], 1.6), oscuro = liso([0.015, 0.015, 0.02], 0.9);
const { bolaTex, llamaTex, chispaTex, figura, ver, llamaEn, explosion, manoMundo } = efectos(L);
const C = kitCiudad(L, null, 7);

// ---------- piezas ----------
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const n2 = (x, y) => Math.sin(x * 0.13 + 1.7) * Math.cos(y * 0.11 + 0.3) + 0.5 * Math.sin(x * 0.31 + y * 0.27 + 2) + 0.25 * Math.sin(x * 0.71 - y * 0.63 + 0.5);
/** Terreno de alturas con colores por vértice (nieve en lo llano, roca en lo empinado). */
function terreno(x0, y0, x1, y1, nx, ny, alt, colorDe, padre, sombra = false) {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, nx, ny); g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, alt(p.getX(i), p.getY(i)));
  g.computeVertexNormals(); const n = g.attributes.normal, cols = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) cols.set(colorDe(p.getX(i), p.getY(i), p.getZ(i), n.getZ(i)), i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; m.castShadow = sombra; padre.add(m); return m;
}
const colNieve = (umbral = 0.62, tono = [0.80, 0.84, 0.93], rocaC = [0.30, 0.30, 0.34]) => (x, y, z, nz) => {
  const roca = smooth((umbral + 0.1 * n2(x * 0.7, y * 0.7) - nz) / 0.08) * smooth((z - 2) / 4), v = 0.035 * n2(x * 2.3, y * 2.1);
  return tono.map((a, i) => lerp(a + v, rocaC[i] + v * 1.5, roca)); };
const cono = (r, h, loc, mat, padre, seg = 9) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg).rotateX(Math.PI / 2), mat); m.position.set(...loc); m.castShadow = m.receiveShadow = true; padre.add(m); return m; };
const PINO = { hoja: toon([0.10, 0.30, 0.17], 0.6), hoja2: toon([0.14, 0.38, 0.21], 0.6), nieve: toon([0.93, 0.96, 1.0], 0.78), tronco: toon([0.30, 0.20, 0.12], 0.6) };
const PINO_N = { hoja: liso([0.06, 0.16, 0.10], 0.9), hoja2: liso([0.08, 0.20, 0.12], 0.9), nieve: liso([0.75, 0.78, 0.86], 0.9), tronco: liso([0.2, 0.13, 0.08], 0.9) };
function pino(x, y, z, h, padre, M = PINO) {
  cil(0.04 * h, h * 0.25, [x, y, z + h * 0.12], M.tronco, 8, padre);
  for (let i = 0; i < 3; i++) { const r = h * (0.30 - 0.07 * i), hh = h * (0.40 - 0.05 * i), zz = z + h * (0.2 + 0.23 * i) + hh / 2;
    cono(r, hh, [x, y, zz], i % 2 ? M.hoja2 : M.hoja, padre); cono(r * 0.5, hh * 0.45, [x, y, zz + hh * 0.28], M.nieve, padre); }
}
/** Objeto de Poly Haven con un alto final en metros, apoyado en z. */
function poner(id, [x, y, z], rot, alto) { const b = L.medida(id), s = alto / (b.max.y - b.min.y); return traer(id, [x, y, z - b.min.y * s], rot, s); }
/** Barra entre dos puntos (Blender) dentro de un padre. */
function barra(a, b, r, mat, padre) { const A = V(...a), B = V(...b), d = B.clone().sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), mat);
  m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.castShadow = true; padre.add(m); return m; }
const bolsa = (x, y, z, rot, padre) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), arena); m.scale.set(0.62, 0.34, 0.24); m.position.set(x, y, z); m.rotation.z = rot; m.castShadow = m.receiveShadow = true; padre.add(m); };
const meter = (o, g) => { g.add(o); return o; };   // los objetos del kit de ciudad caen en mundo: los paso al decorado
/** Cartel de chapa en un caño, que mira a cámara: tablero + texto. */
function cartel(x, y, lineas, col, txtCol, w = 1.6, h = 0.9, z = 2.3, padre) {
  cil(0.04, z, [x, y + 0.04, z / 2], metal, 8, padre); caja([w + 0.08, 0.05, h + 0.08], [x, y, z], negro, [0, 0, 0], padre); caja([w, 0.06, h], [x, y - 0.01, z], col, [0, 0, 0], padre);
  lineas.forEach((s, i) => { const tx = texto(s, h * 0.28, txtCol, { ancho: w * 0.88, padre }); tx.position.set(x, y - 0.05, z + (lineas.length - 1) * h * 0.2 - i * h * 0.4); });
}
const nieveBola = (r, mat = nieveT) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), mat); m.castShadow = true; return m; };

// ============================== MONTAÑA (0) ==============================
const gM = en(new THREE.Group()); mundo.add(gM);
caja([7.2, 106, 0.1], [0, 22, 0], asfalto);
for (let y = -28; y < 74; y += 5) caja([0.14, 2.4, 0.012], [0, y, 0.056], amarillo);
for (const s of [-1, 1]) caja([0.12, 106, 0.012], [s * 3.35, 22, 0.056], blancoP);
const plaza = (x, y) => smooth((x - 3.75) / 0.25) * (1 - smooth((x - 19) / 2)) * smooth((y + 7) / 2) * (1 - smooth((y - 17) / 2));
terreno(-70, -30, 70, 62, 230, 150, (x, y) => { const a = Math.abs(x); if (a < 3.65) return -0.2;
  const banco = 0.6 * smooth((a - 3.6) / 0.45) * (1 - 0.6 * smooth((a - 5.0) / 1.6)); return 0.1 + (1 - plaza(x, y)) * (banco + 0.22 * (n2(x * 1.6, y * 1.6) + 1) * smooth((a - 5) / 3)); },
  colNieve(0.4), gM);
const PICOS = [[0, 118, 62, 62], [-48, 132, 50, 52], [46, 126, 56, 54], [18, 165, 82, 72], [-25, 175, 74, 66], [78, 150, 44, 46], [-82, 150, 44, 46]];
const altM = (x, y) => { let z = 0; for (const [px, py, h, r] of PICOS) { const u = 1 - Math.hypot(x - px, y - py) / r; if (u > 0) z = Math.max(z, h * u ** 1.15 * (1 + 0.1 * n2(x * 0.4, y * 0.4))); }
  return (Math.abs(x) < 3.65 && y < 66 ? -0.2 : 0.1) + z + 2.4 * n2(x * 0.9, y * 0.9) * clamp01(z / 12); };
terreno(-160, 60, 160, 240, 200, 120, altM, colNieve(0.66, [0.84, 0.88, 0.97], [0.28, 0.29, 0.34]), gM);
// pinos: en el campo a los costados y al pie de la montaña
for (let i = 0; i < 70; i++) { const s = azar() < 0.5 ? -1 : 1, x = s * entre(7.5, 55), y = entre(6, 70);
  if (x > 4 && x < 21 && y < 19) continue; pino(x, y, 0.2, entre(3.2, 5.6), gM); }
for (let i = 0; i < 40; i++) { const x = entre(-60, 60), y = entre(62, 78); if (Math.abs(x) < 6) continue; pino(x, y, altM(x, y) - 0.2, entre(4, 6.5), gM); }
// la caseta de control (chapa, techo con nieve, cartel, ventana, puerta, caño de estufa)
const HUT = [13.2, 11.0];
caja([4.6, 3.6, 3.4], [HUT[0], HUT[1], 1.8], chapa); caja([5.2, 4.3, 0.18], [HUT[0], HUT[1], 3.6], liso([0.2, 0.22, 0.2], 0.6), [rad(5), 0, 0]);
caja([5.2, 4.3, 0.3], [HUT[0], HUT[1], 3.82], nieveT, [rad(5), 0, 0]);
caja([1.15, 0.08, 2.4], [HUT[0] - 1.1, HUT[1] - 1.83, 1.32], tablas); cil(0.05, 0.08, [HUT[0] - 0.7, HUT[1] - 1.9, 1.3], metal, 8);
caja([1.4, 0.1, 1.1], [HUT[0] + 0.9, HUT[1] - 1.82, 2.0], marco); caja([1.25, 0.06, 0.95], [HUT[0] + 0.9, HUT[1] - 1.86, 2.0], liso([0.9, 0.75, 0.45], 0.4, [1, 0.8, 0.45], 0.6));
caja([4.2, 0.06, 0.55], [HUT[0], HUT[1] - 1.85, 3.05], crema);
{ const t = texto('CONTROL DE AVALANCHAS', 0.2, '#1e2a14', { ancho: 3.9 }); t.position.set(HUT[0], HUT[1] - 1.9, 3.05); }
cil(0.12, 2.4, [HUT[0] + 1.6, HUT[1] + 0.8, 4.4], metal, 10);
poner('power_box_01', [HUT[0] - 2.25, HUT[1] - 1.0, 1.1], rad(-90), 0.7);
// bandera en el mástil
cil(0.045, 6, [HUT[0] - 3.0, HUT[1] - 1.6, 3.0], metal, 8);
const bandera = new THREE.Group(); bandera.position.set(HUT[0] - 3.0, HUT[1] - 1.6, 5.5); gM.add(bandera);
[[rojoT, 0.33], [blancoT, 0.88], [rojoT, 1.43]].forEach(([m, x]) => caja([0.55, 0.04, 0.9], [x, 0, 0], m, [0, 0, 0], bandera));
{ const hoja = new THREE.Mesh(new THREE.CircleGeometry(0.2, 5).rotateX(Math.PI / 2), rojoT); hoja.position.set(0.88, -0.03, 0); bandera.add(hoja); }
poner('street_lamp_01', [9.4, 8.2, 0.15], 0, 4.8);
// el obús (verde oliva) dentro de un semicírculo de bolsas de arena
const GX = 6.6, GY = 2.4;
const gun = new THREE.Group(); gun.position.set(GX, GY, 0.12); gun.rotation.z = rad(4); gM.add(gun);
for (const s of [-1, 1]) { const w = cil(0.62, 0.32, [s * 1.05, 0, 0.62], negro, 26, gun); w.rotation.y = Math.PI / 2;
  const h = cil(0.34, 0.36, [s * 1.05, 0, 0.62], OL, 18, gun); h.rotation.y = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const b = caja([0.05, 0.08, 0.6], [s * 1.24, 0, 0.62], OLD, [0, 0, 0], gun); b.rotation.x = i * Math.PI / 5; } }
caja([2.0, 0.32, 0.3], [0, 0, 0.62], OLD, [0, 0, 0], gun);
const escudo = caja([2.4, 0.09, 1.35], [0, -0.32, 1.45], OL, [rad(-8), 0, 0], gun);
{ const t = texto('1958', 0.3, '#f4ecd0', { ancho: 0.9, padre: gun }); t.position.set(0.6, -0.4, 1.6); t.rotation.x = rad(-8); }
for (const s of [-1, 1]) { barra([s * 0.3, -0.1, 0.62], [s * 1.25, -3.4, 0.08], 0.09, OL, gun); caja([0.5, 0.12, 0.42], [s * 1.25, -3.45, 0.2], OLD, [rad(15), 0, 0], gun); }
const elev = new THREE.Group(); elev.position.set(0, 0.05, 1.32); gun.add(elev);
const recoil = new THREE.Group(); elev.add(recoil);
{ const b = cil(0.12, 3.3, [0, 1.15, 0], OL, 18, recoil); b.rotation.x = Math.PI / 2;
  const mb = cil(0.19, 0.4, [0, 2.9, 0], OLD, 18, recoil); mb.rotation.x = Math.PI / 2;
  caja([0.46, 0.6, 0.46], [0, -0.7, 0], OLD, [0, 0, 0], recoil);
  const rc = cil(0.085, 2.0, [0, 0.5, -0.2], OLD, 12, elev); rc.rotation.x = Math.PI / 2; caja([0.5, 1.6, 0.32], [0, -0.1, -0.12], OL, [0, 0, 0], elev); }
const boca = new THREE.Object3D(); boca.position.set(0, 3.2, 0); recoil.add(boca);
const manivela = new THREE.Group(); manivela.position.set(0.72, -0.35, 1.05); gun.add(manivela);
{ const r = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 20).rotateY(Math.PI / 2), negro); manivela.add(r); caja([0.04, 0.04, 0.16], [0.03, 0, 0.08], negro, [0, 0, 0], manivela); }
for (let i = 0; i < 26; i++) { const a = rad(-40 + i * 8.5), r = 3.3; if (a > rad(150)) break; for (let j = 0; j < 2; j++) bolsa(GX + Math.cos(a) * r, GY + 0.6 + Math.sin(a) * r, 0.25 + j * 0.24, a + Math.PI / 2 + j * 0.2, gM); }
const crates = [[9.6, -0.2, 0.3], [10.4, 0.9, -0.2]];
for (const [x, y, r] of crates) poner('old_military_crate', [x, y, 0.15], r, 0.55);
poner('old_military_crate', [9.9, 0.35, 0.72], 0.1, 0.5);
poner('wooden_barrels_01', [11.6, 6.6, 0.15], 0.4, 1.2);
// proyectiles en el cajón abierto
for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.42, 4, 10).rotateZ(Math.PI / 2), latón); m.position.set(9.0 + i * 0.17, -1.2, 0.3); m.rotation.z = rad(80); gM.add(m); }
caja([0.9, 0.6, 0.22], [9.25, -1.2, 0.22], madera);
// la barrera de la ruta
const BAR = [3.95, 10.0];
caja([0.28, 0.28, 1.2], [BAR[0], BAR[1], 0.65], amarT); caja([0.3, 0.3, 0.12], [BAR[0], BAR[1], 0.11], negro);
caja([0.55, 0.4, 0.4], [BAR[0] + 0.35, BAR[1], 1.25], gris);
const brazo = new THREE.Group(); brazo.position.set(BAR[0], BAR[1], 1.25); gM.add(brazo);
for (let i = 0; i < 10; i++) caja([0.7, 0.14, 0.14], [-0.35 - i * 0.7, 0, 0], i % 2 ? blancoT : rojoT, [0, 0, 0], brazo);
caja([1.6, 0.05, 0.55], [-3.6, 0, -0.42], amarT, [0, 0, 0], brazo); caja([1.66, 0.04, 0.61], [-3.6, 0.01, -0.42], negro, [0, 0, 0], brazo);
{ const t = texto('CERRADO', 0.24, '#181420', { ancho: 1.4, padre: brazo }); t.position.set(-3.6, -0.04, -0.42); }
for (const s of [-0.1, 0.1]) caja([0.08, 0.08, 1.15], [-3.95 + s * 2, BAR[1], 0.6], negro);
// a los costados: estacas de nieve, cartel de avalanchas, postes de luz y un jeep estacionado
for (let y = -20; y < 60; y += 7) for (const s of [-1, 1]) { const x = s * 4.25; if (Math.abs(y - BAR[1]) < 1.2 && s > 0) continue;
  cil(0.03, 1.3, [x, y, 0.8], negro, 6); cil(0.032, 0.25, [x, y, 1.35], toon([1, 0.45, 0.05], 0.7), 6); }
cartel(-4.9, 5.2, ['ZONA DE', 'AVALANCHAS'], amarT, '#181420', 1.7, 0.95, 2.4, gM);
cartel(5.2, 15.5, ['RUTA', 'CERRADA'], rojoT, '#ffffff', 1.2, 0.8, 2.0, gM);
for (const y of [-12, 8, 28, 48]) traer('modular_electricity_poles', [-7.2, y, 0.15], rad(90));
for (const dz of [0, 0.35, 0.7]) for (const y of [-12, 8, 28]) cable([-7.2, y, 8.4 + dz], [-7.2, y + 20, 8.4 + dz]);
meter(C.auto(16.6, 4.2, rad(-15), [0.24, 0.30, 0.14]), gM);
for (const [x, y] of [[-6, -2], [-9, 14], [7, 20], [-5.5, 30]]) { const m = nieveBola(0.7, nieve); m.scale.set(1.6, 1.0, 0.5); m.position.set(x, y, 0.2); m.receiveShadow = true; gM.add(m); }
// el camión (frente hacia -y): el parabrisas abierto deja ver al camionero
const camion = toon([0.12, 0.38, 0.78], 0.7), camionO = toon([0.07, 0.24, 0.52], 0.7), interior = toon([0.10, 0.11, 0.15], 0.8), vidrioL = toon([0.17, 0.27, 0.40], 0.8);
const gTruck = new THREE.Group(); gM.add(gTruck); en(gTruck);
caja([2.3, 7.6, 0.35], [0, 1.6, 0.8], negro);
caja([2.4, 1.5, 1.05], [0, -2.5, 1.45], camion); caja([1.7, 0.06, 0.75], [0, -3.27, 1.4], gris);
for (let i = 0; i < 6; i++) caja([0.05, 0.08, 0.7], [-0.7 + i * 0.28, -3.3, 1.4], negro);
for (const s of [-1, 1]) { const f = cil(0.17, 0.08, [s * 0.92, -3.27, 1.55], faro, 16); f.rotation.x = Math.PI / 2; }
caja([2.6, 0.28, 0.32], [0, -3.35, 0.82], toon([0.78, 0.8, 0.84], 0.6));
caja([2.5, 0.15, 2.5], [0, 0.1, 2.3], camion); caja([2.6, 2.2, 0.2], [0, -0.85, 3.55], camion);
for (const s of [-1, 1]) { caja([0.1, 2.1, 1.15], [s * 1.22, -0.85, 1.6], camion); caja([0.05, 1.8, 1.05], [s * 1.23, -0.8, 2.75], vidrioL);
  caja([0.16, 0.16, 1.7], [s * 1.16, -1.88, 2.7], camion); caja([0.08, 0.14, 0.45], [s * 1.5, -1.7, 2.75], negro); barra([s * 1.2, -1.7, 2.9], [s * 1.5, -1.7, 2.9], 0.02, negro, gTruck); }
caja([2.3, 0.55, 0.42], [0, -1.65, 2.0], interior); caja([2.3, 0.1, 0.12], [0, -1.9, 3.43], camionO);
for (const s of [-1, 1]) caja([0.8, 0.5, 0.9], [s * 0.55, -0.3, 1.9], toon([0.30, 0.25, 0.22], 0.75));
{ const v = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 22).rotateX(rad(60)), negro); v.position.set(-0.55, -1.25, 2.35); gTruck.add(v); }
caja([2.6, 5.2, 2.7], [0, 3.25, 2.35], blancoT); caja([2.62, 5.0, 0.3], [0, 3.25, 2.1], rojoT);
{ const t = texto('TRANSPORTES DEL PASO', 0.22, '#c0261c', { ancho: 2.3 }); t.position.set(0, 0.62, 3.25); }
for (const [x, y] of [[-1.15, -2.3], [1.15, -2.3], [-1.15, 2.6], [1.15, 2.6], [-1.15, 4.0], [1.15, 4.0]]) {
  const w = cil(0.55, 0.42, [x, y, 0.55], negro, 22); w.rotation.y = Math.PI / 2; const h = cil(0.25, 0.44, [x, y, 0.55], gris, 12); h.rotation.y = Math.PI / 2; }
en(gM);
const TRK_STOP = 17.4;
const TRY = t => t < c[4] ? lerp(55, TRK_STOP, 1 - (1 - lin(t, c[2] - 1.0, frenaT + 0.5)) ** 2.2) : t >= c[14] ? TRK_STOP - 42 * lin(t, c[14] + 0.6, obusesT + 0.6) ** 1.5 : 99;
en(null);

// ============================== 1910 (200): de noche ==============================
const gN = en(new THREE.Group()); mundo.add(gN);
{ const domo = new THREE.Mesh(new THREE.SphereGeometry(110, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: true,
    vertexShader: 'varying float vz; void main(){ vz = normalize(position).z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying float vz; void main(){ vec3 a = vec3(0.10,0.10,0.20), b = vec3(0.012,0.014,0.035); gl_FragColor = vec4(mix(a, b, smoothstep(-0.05, 0.6, vz)), 1.0); }' }));
  domo.position.set(NX, 20, 0); gN.add(domo);
  const pts = []; for (let i = 0; i < 260; i++) { const a = entre(0, Math.PI * 2), e = entre(0.15, 1.3); pts.push(NX + 100 * Math.cos(e) * Math.cos(a), 20 + 100 * Math.cos(e) * Math.sin(a), 100 * Math.sin(e)); }
  const st = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)), new THREE.PointsMaterial({ color: 0xf0e8d0, size: 2.2, sizeAttenuation: false, fog: false }));
  gN.add(st);
  const luna = figura(bolaTex, [1.6, 1.5, 1.2], gN); ver(luna, true, NX - 30, 98, 52, 9);
  luna.material.depthWrite = false; }
terreno(NX - 70, -20, NX + 70, 100, 140, 120, (x, y) => 0.1 + smooth((y - 12) / 55) * 46 + 0.25 * (n2(x * 1.5, y * 1.5) + 1) * (smooth((y - 9) / 2) + smooth((-y - 1) / 2)) + 3 * n2(x * 0.5, y * 0.5) * smooth((y - 14) / 10),
  colNieve(0.75, [0.62, 0.62, 0.70], [0.20, 0.19, 0.22]), gN);
caja([60, 3.2, 0.16], [NX, 5.65, 0.08], liso([0.30, 0.27, 0.24], 0.95));
for (let x = NX - 29; x < NX + 30; x += 0.75) caja([0.24, 2.4, 0.1], [x, 5.65, 0.2], liso([0.24, 0.16, 0.10], 0.9));
for (const y of [5.0, 6.3]) caja([60, 0.09, 0.13], [NX, y, 0.3], metal);
// la locomotora quitanieves (mira a +x)
function locomotora(padre, colorCab = [0.32, 0.08, 0.06]) {
  const g = new THREE.Group(); padre.add(g); const neg = liso([0.06, 0.06, 0.07], 0.5), bronce = liso([0.6, 0.45, 0.18], 0.35), cabM = liso(colorCab, 0.6);
  const cald = cil(0.78, 3.8, [1.0, 0, 1.75], neg, 22, g); cald.rotation.y = Math.PI / 2;
  for (const x of [0, 1.0, 2.0]) { const a = cil(0.8, 0.08, [x, 0, 1.75], bronce, 22, g); a.rotation.y = Math.PI / 2; }
  cil(0.24, 1.1, [2.4, 0, 2.95], neg, 12, g); cil(0.34, 0.15, [2.4, 0, 3.5], neg, 12, g); cil(0.3, 0.45, [1.1, 0, 2.6], bronce, 14, g);
  caja([2.2, 2.3, 2.8], [-1.8, 0, 2.1], cabM, [0, 0, 0], g); caja([2.6, 2.6, 0.18], [-1.8, 0, 3.55], neg, [0, 0, 0], g);
  for (const s of [-1, 1]) caja([0.8, 0.06, 0.7], [-1.6, s * 1.16, 2.6], liso([0.9, 0.7, 0.4], 0.4, [1, 0.75, 0.4], 1.2), [0, 0, 0], g);
  caja([5.6, 1.9, 0.35], [0, 0, 0.75], neg, [0, 0, 0], g);
  for (const x of [-1.6, -0.2, 1.2]) for (const s of [-1, 1]) { const r = cil(0.6, 0.12, [x, s * 0.98, 0.65], neg, 20, g); r.rotation.x = Math.PI / 2; const h = cil(0.25, 0.14, [x, s * 1.0, 0.65], bronce, 10, g); h.rotation.x = Math.PI / 2; }
  for (const s of [-1, 1]) caja([0.12, 1.9, 1.5], [3.55, s * 0.55, 0.85], liso([0.55, 0.1, 0.06], 0.6), [0, 0, rad(-s * 38)], g);
  const f = cil(0.22, 0.2, [3.0, 0, 2.25], faro, 16, g); f.rotation.y = Math.PI / 2;
  return { g, faro: f };
}
const loco = locomotora(gN); loco.g.position.set(NX - 6.2, 5.65, 0.2);
const locoLuz = new THREE.PointLight(0xffd59a, 26, 0, 2); locoLuz.position.set(NX - 2.8, 4.8, 2.0); gN.add(locoLuz);
const humoLoco = Array.from({ length: 8 }, (_, i) => ({ m: figura(bolaTex, [0.22, 0.21, 0.24], gN), f: i / 8 }));
// montón de nieve sobre las vías
const monton = new THREE.Group(); monton.position.set(NX + 3.2, 5.9, 0.2); gN.add(monton);
for (const [x, y, r] of [[-1.2, 0, 0.9], [0, 0.2, 1.2], [1.2, -0.1, 1.0], [0.5, 0.6, 0.9], [-0.5, -0.4, 0.8], [2.0, 0.3, 0.8]]) { const m = nieveBola(r, nieve); m.scale.z = 0.62; m.position.set(x, y, 0.1); m.receiveShadow = true; monton.add(m); }
// faroles en estacas
const FAROLES = [[NX - 1.6, 3.0], [NX + 5.9, 3.4], [NX + 9.5, 6.9]].map(([x, y]) => {
  cil(0.05, 1.5, [x, y, 0.85], madera, 8); caja([0.3, 0.3, 0.06], [x, y, 1.62], liso([0.1, 0.08, 0.06], 0.5));
  const vid = caja([0.22, 0.22, 0.32], [x, y, 1.82], liso([1, 0.75, 0.4], 0.4, [1, 0.72, 0.35], 2.0)); caja([0.3, 0.3, 0.06], [x, y, 2.01], liso([0.1, 0.08, 0.06], 0.5));
  const l = new THREE.PointLight(0xffb860, 16, 0, 2); l.position.set(x, y - 0.3, 1.9); gN.add(l); return { vid, l, k0: 16 }; });
// postes de telégrafo con cables
for (let x = NX - 24; x <= NX + 24; x += 12) { cil(0.12, 7, [x, 9.0, 3.5], liso([0.25, 0.17, 0.10], 0.9), 10); caja([1.6, 0.12, 0.12], [x, 9.0, 6.6], liso([0.25, 0.17, 0.1], 0.9)); }
for (let x = NX - 24; x < NX + 24; x += 12) for (const dx of [-0.6, 0.6]) cable([x + dx, 9.0, 6.7], [x + 12 + dx, 9.0, 6.7], 0.5, 0.01);
// el cartel de madera "1910"
cil(0.06, 1.9, [NX - 2.9, 1.65, 0.95], madera, 8); caja([1.4, 0.08, 0.62], [NX - 2.9, 1.6, 1.85], toon([0.80, 0.62, 0.40], 0.7));
{ const t = texto('1910', 0.4, '#2a1a0e', { familia: 'mano', ancho: 1.2 }); t.position.set(NX - 2.9, 1.54, 1.85); }
poner('wooden_crate_01', [NX - 4.6, 1.2, 0.1], 0.3, 0.7); poner('wooden_crate_01', [NX - 4.5, 1.25, 0.8], 0.8, 0.55); poner('Barrel_01', [NX + 7.4, 2.0, 0.1], 0.5, 1.1);
for (const [x, y] of [[NX - 7, 0.5], [NX + 9, 0.2], [NX + 3.5, -1.8]]) { const m = nieveBola(0.8, nieve); m.scale.set(1.8, 1.1, 0.4); m.position.set(x, y, 0.1); m.receiveShadow = true; gN.add(m); }
for (let i = 0; i < 22; i++) { const x = NX + entre(-40, 40), y = entre(14, 34); pino(x, y, 0.1 + smooth((y - 12) / 55) * 46 - 0.3, entre(4, 6), gN, PINO_N); }
for (let i = 0; i < 10; i++) { const x = NX + (azar() < 0.5 ? -1 : 1) * entre(11, 30), y = entre(-6, 10); pino(x, y, 0.1, entre(3.5, 5), gN, PINO_N); }
// palas de la cuadrilla, la avalancha y lo que queda
const pala = () => { const g = new THREE.Group(); gN.add(g); cil(0.028, 1.4, [0, 0, -0.62], madera, 8, g); caja([0.34, 0.04, 0.4], [0, 0, -1.4], metal, [0, 0, 0], g); return g; };
const palas = [pala(), pala(), pala()];
const avalancha = Array.from({ length: 28 }, (_, i) => { const m = nieveBola(entre(1.0, 2.2), liso([0.78, 0.81, 0.92], 0.9, [0.40, 0.42, 0.52], 0.7)); m.visible = false; gN.add(m);
  return { m, d: (i * 0.618) % 1, x: entre(-9, 9), z: entre(0, 1) }; });
const polvoN = Array.from({ length: 16 }, (_, i) => ({ m: figura(bolaTex, [0.8, 0.83, 0.95], gN), d: (i * 0.37) % 1, x: entre(-10, 10) }));
const tapado = new THREE.Group(); tapado.visible = false; gN.add(tapado);
for (let i = 0; i < 14; i++) { const m = nieveBola(entre(1.2, 2.0), nieve); m.scale.z = 0.45; m.position.set(NX - 9 + i * 1.5 + entre(-0.4, 0.4), entre(4, 9), 0.2); m.receiveShadow = true; tapado.add(m); }
const cruz = new THREE.Group(); cruz.position.set(NX + 1.5, 1.2, 0.25); gN.add(cruz); en(cruz);
caja([0.14, 0.14, 1.7], [0, 0, 0.85], madera); caja([1.0, 0.14, 0.14], [0, 0, 1.25], madera);
caja([0.5, 0.05, 0.34], [0, -0.09, 1.25], toon([0.82, 0.66, 0.42], 0.7)); { const t = texto('58', 0.22, '#2a1a0e', { familia: 'mano', ancho: 0.45, padre: cruz }); t.position.set(0, -0.12, 1.25); }
en(gN);
const palaClavada = pala(); palaClavada.visible = false;
en(null);

// ============================== TÚNEL (400) ==============================
const gT = en(new THREE.Group()); mundo.add(gT);
const altT = (x, y) => { const pared = smooth((y - 10.5) / 4.0) * 9.2, sube = smooth((y - 23) / 45) * 48; return 0.1 + pared + sube + 1.2 * n2(x * 0.8, y * 0.8) * smooth((y - 10) / 6) * (1 - 0.92 * smooth((y - 12.5) / 1) * (1 - smooth((y - 21.5) / 1.5))) + 0.2 * (n2(x * 2, y * 2) + 1) * (1 - smooth((y - 10) / 3)); };
terreno(TX - 80, -30, TX + 80, 130, 200, 170, (x, y) => (Math.abs(x - TX) < 3 && y < 12.3 ? 0.02 : altT(x, y)), colNieve(0.6, [0.82, 0.86, 0.95], [0.32, 0.30, 0.30]), gT);
// el portal de piedra
caja([2.4, 1.6, 9.6], [TX - 3.5, 12.8, 4.8], piedra); caja([2.4, 1.6, 9.6], [TX + 3.5, 12.8, 4.8], piedra); caja([4.6, 1.6, 3.6], [TX, 12.8, 7.8], piedra);
caja([10.2, 1.9, 0.4], [TX, 12.8, 9.75], liso([0.42, 0.40, 0.38], 0.8)); caja([10.4, 2.0, 0.3], [TX, 12.8, 10.05], nieveT);
caja([5.2, 0.3, 0.35], [TX, 11.95, 6.05], liso([0.45, 0.43, 0.40], 0.8));
caja([4.6, 13.5, 6.0], [TX, 18.8, 3.0], oscuro);
caja([1.5, 0.1, 0.55], [TX, 11.96, 7.3], crema); { const t = texto('1916', 0.3, '#3a2a1a', { ancho: 1.3 }); t.position.set(TX, 11.9, 7.3); }
// vías que entran
for (let y = -26; y < 18; y += 0.75) caja([2.4, 0.24, 0.1], [TX, y, 0.12], liso([0.24, 0.16, 0.10], 0.9));
for (const x of [TX - 0.65, TX + 0.65]) caja([0.09, 44, 0.13], [x, -4, 0.22], metal);
caja([3.4, 44, 0.12], [TX, -4, 0.05], liso([0.32, 0.29, 0.26], 0.95));
// la ruta en la cornisa de arriba, con baranda y autos
caja([70, 5.0, 0.2], [TX, 17.6, 9.4], asfalto); for (let x = TX - 34; x < TX + 34; x += 4) caja([2.0, 0.12, 0.01], [x, 17.6, 9.51], amarillo);
for (let x = TX - 34; x < TX + 34; x += 2) caja([0.1, 0.1, 0.8], [x, 15.25, 9.75], metal); caja([70, 0.06, 0.25], [TX, 15.2, 10.05], metal);
const autosT = [[18.6, 1, [0.75, 0.08, 0.06]], [16.6, -1, [0.92, 0.7, 0.1]], [18.6, 1, [0.12, 0.3, 0.7]]].map(([y, d, col]) => { const g = meter(C.auto(TX, y, d > 0 ? rad(90) : rad(-90), col), gT); g.position.z = 9.5; return { g, y, d }; });
// señal ferroviaria, postes y pinos
cil(0.08, 5, [TX - 2.6, 4, 2.5], metal, 8); caja([0.5, 0.25, 1.2], [TX - 2.6, 3.9, 4.6], negro);
for (const [z, col, on] of [[5.0, [1, 0.1, 0.05], 0.15], [4.6, [1, 0.7, 0.1], 0.1], [4.2, [0.1, 1, 0.3], 2.2]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), liso(col, 0.4, col, on)); b.position.set(TX - 2.6, 3.76, z); gT.add(b); }
cartel(TX + 3.4, 1.0, ['PASO', 'A NIVEL'], blancoT, '#181420', 1.1, 0.7, 2.0, gT);
for (let i = 0; i < 46; i++) { const x = TX + entre(-50, 50), y = entre(13, 40); if (Math.abs(x - TX) < 7 && y < 22) continue; const z = altT(x, y); if (y > 14 && y < 21) continue; pino(x, y, z - 0.2, entre(3.5, 6), gT); }
for (let i = 0; i < 16; i++) { const x = TX + (azar() < 0.5 ? -1 : 1) * entre(5, 28), y = entre(-14, 8); pino(x, y, 0.1, entre(3.4, 5.4), gT); }
for (const y of [-16, 0]) traer('modular_electricity_poles', [TX - 5.5, y, 0.1], rad(90));
for (const dz of [0, 0.35]) cable([TX - 5.5, -16, 8.3 + dz], [TX - 5.5, 0, 8.3 + dz]);
// el tren (loco + dos vagones), avanza hacia +y
const tren = new THREE.Group(); gT.add(tren); tren.rotation.z = rad(90);
const loco2 = locomotora(tren, [0.10, 0.25, 0.14]); loco2.g.position.set(0, 0, 0.3);
for (const [x0, col] of [[-6.8, [0.55, 0.12, 0.08]], [-13.4, [0.12, 0.32, 0.2]]]) {
  const m = liso(col, 0.6); caja([6.0, 2.5, 2.6], [x0, 0, 2.0], m, [0, 0, 0], tren); caja([6.3, 2.8, 0.2], [x0, 0, 3.4], liso([0.1, 0.1, 0.1], 0.6), [0, 0, 0], tren);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) caja([0.8, 0.06, 0.7], [x0 - 2.1 + i * 1.4, s * 1.26, 2.3], liso([0.9, 0.8, 0.55], 0.4, [1, 0.85, 0.5], 0.5), [0, 0, 0], tren);
  for (const x of [x0 - 2, x0 + 2]) for (const s of [-1, 1]) { const r = cil(0.45, 0.12, [x, s * 0.98, 0.6], negro, 16, tren); r.rotation.x = Math.PI / 2; } }
const humoTren = Array.from({ length: 9 }, (_, i) => ({ m: figura(bolaTex, [0.75, 0.76, 0.8], gT), f: i / 9 }));
const TREN_Y = t => lerp(-6, 30, lin(t, c[7] - 0.4, c[8] - 0.4));
en(null);

// ============================== CORTE (600) ==============================
const gC = en(new THREE.Group()); mundo.add(gC);
const SLX = CX - 4, SLY = 8, ANG = rad(20), SA = Math.sin(ANG), CA = Math.cos(ANG), SLZ = 8 * SA;
const LAYERS = [[0.7, [0.70, 0.80, 0.95]], [0.55, [0.95, 0.96, 0.98]], [0.7, [0.92, 0.84, 0.66]], [0.5, 'floja'], [0.75, [0.98, 0.98, 1.0]], [0.7, [0.62, 0.78, 0.96]]];
const TOPE = LAYERS.reduce((s, l) => s + l[0], 0), PIE0 = SLX + 8 * CA;
const altC = (x, y) => { const sup = SLZ + TOPE * CA - (x - SLX) / CA * SA; const atras = smooth((y - 9.6) / 0.6);
  if (y < 9.6 && x > PIE0 + 0.6 && x < PIE0 + 8.6) return -0.05;
  return 0.1 + Math.max(0, atras * (sup - 0.1)) + 0.25 * (n2(x * 1.5, y * 1.5) + 1) * (1 - atras) * (1 - smooth((x - PIE0 + 1.5) / 1) * (1 - smooth((x - PIE0 - 10) / 1))) + 1.5 * n2(x * 0.6, y * 0.6) * atras * smooth((y - 14) / 10) + smooth((y - 40) / 60) * 40; };
terreno(CX - 80, -30, CX + 80, 160, 200, 190, altC, colNieve(0.62), gC);
const sl = new THREE.Group(); sl.position.set(SLX, SLY, SLZ); sl.rotation.y = ANG; gC.add(sl);
caja([16, 4, 12], [0, 0, -6], toon([0.42, 0.37, 0.33], 0.7), [0, 0, 0], sl);
for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(entre(0.15, 0.4), 0), toon([0.30, 0.27, 0.24], 0.7)); m.position.set(entre(-7.6, 7.6), -2.05, entre(-3.5, -0.3)); m.scale.y = 0.3; sl.add(m); }
const capaFlojaMat = toon([0.46, 0.47, 0.52], 0.75);
const capas = []; let zc = 0; const NSEG = 8, SEGW = 16 / NSEG;
LAYERS.forEach(([th, col], i) => {
  const mat = col === 'floja' ? capaFlojaMat : toon(col, 0.82);
  const g = new THREE.Group(); g.position.z = zc; sl.add(g); const entera = new THREE.Group(); g.add(entera);
  caja([16, 4, th], [0, 0, th / 2], mat, [0, 0, 0], entera);
  if (col === 'floja') for (let j = 0; j < 70; j++) caja([0.07, 0.02, 0.07], [entre(-7.8, 7.8), -2.01, entre(0.06, th - 0.06)], toon([0.30, 0.30, 0.34], 0.8), [0, 0, entre(0, 1)], entera);
  const segs = Array.from({ length: NSEG }, (_, j) => { const s = new THREE.Group(); s.position.x = -8 + SEGW * (j + 0.5); g.add(s);
    caja([SEGW - 0.03, 4, th], [0, 0, th / 2], mat, [0, 0, 0], s); s.visible = false; return s; });
  capas.push({ g, entera, segs, th, z0: zc }); zc += th; });
const marcoRojo = new THREE.Group(); marcoRojo.position.set(0, -2.06, capas[3].z0); sl.add(marcoRojo);
const rojoE = liso([1, 0.1, 0.05], 0.4, [1, 0.1, 0.05], 1.4);
for (const [w, h, x, z] of [[16.1, 0.07, 0, capas[3].th + 0.03], [16.1, 0.07, 0, -0.03], [0.07, capas[3].th + 0.1, -8.03, capas[3].th / 2], [0.07, capas[3].th + 0.1, 8.03, capas[3].th / 2]]) caja([w, 0.03, h], [x, 0, z], rojoE, [0, 0, 0], marcoRojo);
// la ruta y los autos al pie
const PIE = SLX + 8 * CA;
caja([7, 60, 0.1], [PIE + 4.6, 10, 0.0], asfalto); for (let y = -18; y < 40; y += 5) caja([0.12, 2.4, 0.01], [PIE + 4.6, y, 0.075], amarillo);
const autosC = [[PIE + 2.6, 7.4, [0.12, 0.3, 0.75]], [PIE + 6.3, 5.0, [0.92, 0.7, 0.1]]].map(([x, y, col]) => ({ g: meter(C.auto(x, y, 0, col), gC), x, y }));
for (const y of [-6, 14]) cartel(PIE + 8.9, y, ['¡ATENCIÓN!', 'AVALANCHAS'], amarT, '#181420', 1.4, 0.8, 2.2, gC);
for (let i = 0; i < 30; i++) { const x = CX + entre(-40, 40), y = entre(-10, 30); if (x > SLX - 9 && x < PIE + 9 && y < 14) continue; pino(x, y, altC(x, y) - 0.2, entre(3.4, 5.6), gC); }
for (let i = 0; i < 22; i++) { const x = entre(SLX - 10, PIE0 + 2), y = entre(11, 22); pino(x, y, altC(x, y) - 0.25, entre(3.4, 5.4), gC); }
for (let i = 0; i < 12; i++) { const x = entre(SLX - 10, PIE0), y = entre(10.5, 20), m = new THREE.Mesh(new THREE.IcosahedronGeometry(entre(0.4, 0.9), 0), toon([0.36, 0.34, 0.33], 0.65)); m.position.set(x, y, altC(x, y)); m.scale.z = 0.6; m.castShadow = true; gC.add(m); }
const explC = Array.from({ length: 14 }, () => figura(bolaTex, [1, 1, 1], gC)), llamasC = [0, 1, 2].map(() => figura(llamaTex, [1, 1, 1], gC));
const polvoC = Array.from({ length: 14 }, (_, i) => ({ m: figura(bolaTex, [0.95, 0.97, 1.05], gC), a: i * 2.3 }));
const slPunto = (x, z) => { const v = V(x, -2, z).applyAxisAngle(V(0, 1, 0), ANG); return V(SLX + v.x, SLY + v.y, SLZ + v.z); };
en(null);

// ============================== CASAS (800) ==============================
const gH = en(new THREE.Group()); mundo.add(gH);
terreno(HX - 70, -30, HX + 70, 150, 160, 160, (x, y) => 0.1 + 0.22 * (n2(x * 1.6, y * 1.6) + 1) * smooth((Math.abs(x - HX) - 8) / 2) + smooth((y - 30) / 60) * 34 * (0.7 + 0.3 * n2(x * 0.2, 3)), colNieve(0.6), gH);
const tejaA = toon([0.55, 0.14, 0.12], 0.6), tejaB = toon([0.22, 0.20, 0.30], 0.6);
function casa(x, pared, teja) {
  const H = { x }; caja([4.8, 5.0, 3.9], [x, 10.5, 2.05], pared); caja([4.9, 5.1, 0.35], [x, 10.5, 0.2], ladrillo);
  caja([1.15, 0.08, 2.5], [x + 1.25, 7.97, 1.45], toon([0.40, 0.22, 0.12], 0.7)); cil(0.05, 0.08, [x + 1.6, 7.9, 1.45], metal, 8);
  caja([1.5, 0.1, 1.35], [x - 1.0, 7.98, 2.35], marco); caja([1.36, 0.06, 1.2], [x - 1.0, 7.94, 2.35], liso([0.9, 0.78, 0.5], 0.4, [1, 0.8, 0.5], 0.5));
  caja([0.05, 0.08, 1.2], [x - 1.0, 7.9, 2.35], marco); caja([1.6, 0.3, 0.08], [x - 1.0, 7.85, 1.62], marco);
  for (const s of [-1, 1]) caja([0.42, 0.07, 1.45], [x - 1.0 + s * 0.98, 7.93, 2.35], toon([0.22, 0.45, 0.30], 0.7));
  H.chim = caja([0.7, 0.7, 2.6], [x + 1.4, 11.2, 6.0], ladrillo);
  for (const s of [-1, 1]) { const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([x + s * 2.4, 7.9, 4.0, x + s * 2.4, 13.1, 4.0, x + s * 2.4, 10.5, 6.3], 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, pared.clone()); m.material.side = THREE.DoubleSide; m.material.map = null; m.material.normalMap = null; m.castShadow = true; gH.add(m); }
  H.cumbrera = new THREE.Group(); H.cumbrera.position.set(x, 10.5, 6.35); gH.add(H.cumbrera);
  H.paneles = [-1, 1].map(s => { const p = new THREE.Group(); p.rotation.x = -s * rad(41); H.cumbrera.add(p);
    caja([5.6, 3.9, 0.18], [0, s * 1.95, 0], teja, [0, 0, 0], p);
    const nv = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.7, 1), nieveT); nv.castShadow = true; nv.position.set(0, s * 1.85, 0.6); p.add(nv);
    return { p, nv, s }; });
  return H;
}
const casaA = casa(HX - 3.3, revoqueA, tejaA), casaB = casa(HX + 3.3, revoqueB, tejaB);
const humoChim = Array.from({ length: 7 }, (_, i) => ({ m: figura(bolaTex, [0.6, 0.6, 0.64], gH), f: i / 7 }));
// cerca, buzón, muñeco de nieve, faroles y pinos
for (const [x0, x1] of [[HX - 14, HX - 6.2], [HX + 6.2, HX + 14]]) { for (let x = x0; x <= x1; x += 0.5) caja([0.12, 0.06, 1.0], [x, 6.4, 0.6], toon([0.85, 0.80, 0.70], 0.8)); caja([x1 - x0, 0.05, 0.1], [(x0 + x1) / 2, 6.38, 0.85], toon([0.85, 0.8, 0.7], 0.8)); }
cil(0.05, 1.2, [HX - 0.05, 6.6, 0.7], madera, 8); caja([0.35, 0.6, 0.35], [HX - 0.05, 6.6, 1.4], rojoT);
{ const b1 = nieveBola(0.55), b2 = nieveBola(0.4), b3 = nieveBola(0.28); b1.position.set(HX + 7.4, 5.6, 0.55); b2.position.set(HX + 7.4, 5.6, 1.35); b3.position.set(HX + 7.4, 5.6, 1.95); gH.add(b1, b2, b3);
  cono(0.06, 0.3, [HX + 7.4, 5.3, 1.95], toon([1, 0.5, 0.1], 0.7), gH, 8).rotation.x = Math.PI; }
poner('street_lamp_01', [HX - 7.2, 7.0, 0.1], 0, 4.6); poner('street_lamp_01', [HX + 7.8, 8.5, 0.1], 0, 4.6);
for (let i = 0; i < 30; i++) { const x = HX + entre(-40, 40), y = entre(14, 34); pino(x, y, 0.1 + smooth((y - 30) / 60) * 34 * (0.7 + 0.3 * n2(x * 0.2, 3)) - 0.2, entre(3.6, 6), gH); }
for (const s of [-1, 1]) pino(HX + s * 9.5, 9.5, 0.1, 5.2, gH);
{ const tr = toon([0.75, 0.12, 0.1], 0.7); caja([0.7, 1.5, 0.08], [HX + 0.9, 2.6, 0.42], tr); for (const s of [-1, 1]) caja([0.06, 1.6, 0.1], [HX + 0.9 + s * 0.3, 2.6, 0.25], toon([0.3, 0.3, 0.32], 0.7));
  const dr = nieveBola(0.8, nieve); dr.scale.set(1.8, 1.2, 0.35); dr.position.set(HX - 0.8, 2.2, 0.1); gH.add(dr);
  cil(0.025, 1.2, [HX - 1.4, 2.4, 0.6], madera, 8); caja([0.3, 0.04, 0.35], [HX - 1.4, 2.4, 1.25], metal); }
const escoba = new THREE.Group(); gH.add(escoba); cil(0.03, 1, [0, 0, 0.5], madera, 8, escoba); caja([0.4, 0.1, 0.2], [0, 0, 1.0], toon([0.85, 0.62, 0.25], 0.7), [0, 0, 0], escoba);
const pedazos = Array.from({ length: 9 }, (_, i) => { const m = nieveBola(0.14 + 0.05 * (i % 3)); m.visible = false; gH.add(m); return m; });
const pilaSuelo = nieveBola(0.6, nieve); pilaSuelo.scale.set(1.3, 0.8, 0.35); pilaSuelo.position.set(HX - 3.9, 7.1, 0.12); pilaSuelo.receiveShadow = true; gH.add(pilaSuelo);
const escombros = new THREE.Group(); escombros.visible = false; gH.add(escombros);
for (let i = 0; i < 7; i++) { const m = caja([0.18, 0.08, entre(1.6, 2.6)], [HX + 3.3 + entre(-2, 2), 9.0 + entre(-1.0, 1.0), 4.7], tejaB, [entre(-0.8, 0.8), entre(-0.9, 0.9), 0], escombros); }
for (let i = 0; i < 8; i++) { const m = nieveBola(entre(0.6, 1.0)); m.position.set(HX + 3.3 + entre(-2.2, 2.2), 9.0 + entre(-1.0, 1.0), 4.3 + entre(0, 0.6)); m.scale.z = 0.7; escombros.add(m); }
const polvoH = Array.from({ length: 14 }, (_, i) => ({ m: figura(bolaTex, [0.95, 0.97, 1.05], gH), a: i * 2.3 }));
en(null);

// ============================== efectos de los disparos ==============================
const HITS = [[0.1, [-9, 90]], [1.85, [7, 93]], [disp1T + 0.02, [-2, 87]], [disp10T, [-9, 90]], [disp10T + 0.9, [12, 95]], [END - 0.3, [7, 93]]]
  .map(([tf, [x, y]]) => ({ tf, A: V(x, y - 2, altM(x, y) + 1), B: V(x + 2, y - 22, altM(x + 2, y - 22) + 1.5) }));
const FLIGHT = 0.85;
const fxDisp = HITS.map(() => ({ boca: Array.from({ length: 12 }, () => figura(bolaTex, [1, 1, 1], gM)), imp: Array.from({ length: 12 }, () => figura(bolaTex, [1, 1, 1], gM)),
  nube: Array.from({ length: 10 }, (_, i) => ({ m: figura(bolaTex, [0.92, 0.95, 1.05], gM), a: i * 2.4 })),
  bolas: Array.from({ length: 14 }, (_, i) => { const m = nieveBola(entre(1.8, 3.2)); m.visible = false; gM.add(m); return { m, d: (i * 0.618) % 1, dx: entre(-5, 5) }; }) }));
const fogon = figura(chispaTex, [1.4, 1.1, 0.5], gM), fogon2 = figura(llamaTex, [1, 1, 1], gM);
const ultimo = t => HITS.reduce((m, h) => (t >= h.tf ? h.tf : m), -99);
const casquillo = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.5, 4, 12), latón); casquillo.castShadow = true; gM.add(casquillo);
// copos de nieve que caen cerca de la cámara (siempre algo se mueve)
const copos = Array.from({ length: 110 }, (_, i) => ({ m: figura(bolaTex, [1.2, 1.2, 1.25], mundo), d: [(i * 0.37) % 1, (i * 0.713) % 1, (i * 0.291) % 1] }));
copos.forEach(o => { o.m.renderOrder = 3; });

// ============================== personajes ==============================
const SAm = personaje({ ropa: 'militar', sombrero: 'casco_militar', manos: 'mano', calzado: 'bota' });
const SBm = personaje({ ropa: 'militar', sombrero: 'casco_militar', extras: ['bigote'], manos: 'mano', calzado: 'bota' });
const CAM = personaje({ ropa: 'camisa', sombrero: 'gorra_azul', extras: ['barba_bigote_negra'], manos: 'mano_clara', calzado: 'bota' });
const OB = [personaje({ ropa: 'chaleco', sombrero: 'boina', manos: 'mano', calzado: 'bota' }),
  personaje({ ropa: 'chaleco_marron', sombrero: 'gorra_marron', extras: ['bigote'], manos: 'mano', calzado: 'bota' }),
  personaje({ ropa: 'delantal_cuero', sombrero: 'bombin', extras: ['barba_bigote_negra'], manos: 'mano', calzado: 'bota' })];
const VEC = personaje({ ropa: 'buzo', sombrero: 'pelo_marron', bufanda: 'amarilla', manos: 'mano_clara', calzado: 'bota' });
const oculto = { visible: false };
const OBPOS = [[NX - 0.2, 3.4], [NX + 2.4, 2.9], [NX + 4.7, 3.6]];
const SAX = GX - 2.6, SAY = GY - 1.3, GUARDIA = [5.3, 8.6], CARGA = [GX + 1.6, GY - 1.6];
const PALEA = [[[-0.27, 1.02], [-0.20, 0.70], [0.10, 0.62]], [[0.27, 1.02], [0.50, 0.75], [0.55, 0.40]]];
const BARRE = [[[-0.27, 1.02], [-0.05, 1.10], [0.25, 1.30]], [[0.27, 1.02], [0.55, 1.20], [0.62, 1.62]]];
const CARGA_P = [[[-0.27, 1.02], [-0.30, 0.80], [0.05, 0.78]], [[0.27, 1.02], [0.30, 0.80], [0.12, 0.8]]];
const MANIVELA = t => [POSES.quieto[0], [[0.27, 1.02], [0.55, 0.85], [0.72 + 0.1 * Math.cos(t * 7), 0.75 + 0.1 * Math.sin(t * 7)]]];

// ---------- cámara ----------
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const MONT = [-2, 90, 30];
k.shots([
  S(0, [3.8, -5.0, 2.0], [6.4, 20, 8.5], { des: 0.3 }),
  S(2.25, [4.2, -3.6, 2.2], [6.6, 20, 9], { glide: true, des: 0.3 }),
  S(2.3, [2.0, 8, 2.4], MONT, { des: 0.25 }),
  S(c[1] + 0.1, [1.4, 3.6, 2.15], [2.6, 10.5, 1.6], { des: 0.35 }),
  S(cuidT - 0.2, [0.2, 0.6, 2.2], [3.4, 10.5, 1.7], { glide: true, des: 0.35 }),
  S(c[2] + 0.05, [-1.4, 3.0, 2.1], [0.2, 22, 2.2], { des: 0.35 }),
  S(gritaT - 0.2, [-2.1, TRK_STOP - 6.4, 2.75], [-2.25, TRK_STOP - 0.9, 2.75]),
  S(tirarT - 0.4, [-0.3, TRK_STOP - 6.0, 2.4], [5.2, 2.2, 1.7], { des: 0.5 }),
  S(c[3] + 0.05, [SAX - 0.2, SAY - 4.2, 2.1], [SAX + 0.2, SAY, 1.9]),
  S(esoT - 0.1, [3.4, -6.5, 2.2], [5.6, 25, 9], { des: 0.3 }),
  // 1910
  S(c[4], [NX - 3.6, -2.4, 2.0], [NX - 2.4, 6, 1.9], { cut: true, des: 0.45 }),
  S(pasoT + 0.6, [NX + 1.2, -3.6, 2.2], [NX + 2.2, 6, 1.8], { glide: true, des: 0.45 }),
  S(matoT - 0.2, [NX + 3.0, -1.2, 2.0], [NX + 3.2, 5, 1.5]),
  S(c[5] + 0.05, [NX + 1.2, -6.8, 2.4], [NX + 1.6, 6, 2.0], { des: 0.35 }),
  S(avT - 0.15, [NX - 0.1, -0.6, 2.1], [NX - 0.2, 3.4, 1.9]),
  S(viasT - 0.3, [NX - 1.8, -0.4, 1.7], [NX - 1.2, 5.6, 1.3]),
  S(c[6] + 0.05, [NX + 2.4, -3.2, 1.8], [NX + 2.6, 3.4, 2.3], { des: 0.5 }),
  S(bajoT - 0.35, [NX + 2.0, -7.0, 2.6], [NX + 3, 30, 15], { des: 0.3 }),
  S(bajoT + 0.75, [NX + 2.2, -9.5, 3.2], [NX + 2.4, 5, 1.8], { des: 0.3 }),
  S(bajoT + 2.05, [NX + 1.7, -1.9, 1.75], [NX + 1.7, 1.4, 1.4]),
  // túnel
  S(c[7], [TX + 5.2, -11, 2.4], [TX + 0.5, 8, 3.2], { cut: true, des: 0.35 }),
  S(tunelT - 0.05, [TX + 2.6, 1.5, 2.2], [TX, 14, 3.0], { des: 0.4 }),
  S(mont7T - 0.15, [TX + 3, -2, 12], [TX, 17.6, 9.6], { des: 0.35 }),
  // corte
  S(c[8], [CX - 2.0, -16, 4.6], [CX - 2.0, 7, 4.4], { cut: true, des: 0.3 }),
  S(capaT - 0.1, [CX - 3.0, -9, 4.6], [CX - 3.0, 7, 5.0], { des: 0.35 }),
  S(algunaT - 0.15, [CX - 3.4, -5.2, 5.0], [CX - 3.4, 7, 5.0], { des: 0.4 }),
  S(c[9] + 0.05, [CX + 3.0, -15, 3.8], [CX + 3.5, 7, 2.8], { des: 0.3 }),
  S(llevaT - 0.05, [PIE + 4.5, -6.0, 2.3], [PIE + 4.0, 6.5, 1.3], { des: 0.4 }),
  // montaña: cierran, apuntan, disparan
  S(c[10], [1.4, 3.6, 2.15], [2.6, 10.5, 1.6], { cut: true, des: 0.35 }),
  S(apuntT - 0.15, [GX - 2.4, GY - 5.2, 2.1], [GX - 0.2, GY, 1.6], { des: 0.45 }),
  S(disp10T - 0.3, [3.4, -7.0, 2.2], [5.8, 25, 9], { des: 0.3 }),
  S(c[11] + 0.05, [2.0, 8, 2.4], [MONT[0] + 3, MONT[1], MONT[2] - 2], { des: 0.25 }),
  S(abajo11T - 0.2, [0.2, -4, 2.3], [0, 45, 6], { des: 0.3 }),
  // casas
  S(c[12], [HX - 3.2, -1.8, 2.4], [HX - 3.4, 7, 3.0], { cut: true, des: 0.4 }),
  S(techoT - 0.1, [HX - 4.4, 1.6, 2.6], [HX - 3.7, 7, 3.6], { des: 0.5 }),
  S(antesT - 0.15, [HX + 3.4, -1.2, 2.6], [HX + 3.3, 7, 4.2], { des: 0.4 }),
  S(enteroT - 0.45, [HX + 1.6, -6.0, 2.6], [HX + 2.2, 7, 3.6], { des: 0.35 }),
  // corte: la explosión rompe la capa floja
  S(c[13], [CX - 3.6, -9, 5.4], [CX - 3.6, 7, 5.6], { cut: true, des: 0.35 }),
  S(dejaT - 0.2, [CX - 2.0, -16, 4.6], [CX - 2.0, 7, 4.4], { des: 0.3 }),
  S(grande13T - 0.45, [PIE + 4.5, -6.0, 2.3], [PIE + 4.0, 6.5, 1.3], { des: 0.4 }),
  // final: la ruta abierta, el obús con 1958 y el loop
  S(c[14], [6.2, 2.2, 2.1], [0.6, 16, 2.2], { cut: true, des: 0.35 }),
  S(milT - 0.2, [GX + 1.0, GY - 4.3, 1.9], [GX + 0.3, GY, 1.7], { des: 0.5 }),
  S(obusesT - 0.3, [GX - 3.2, GY - 6.2, 2.15], [GX - 0.8, GY + 3, 2.0], { des: 0.4 }),
  S(c[15], [3.8, -5.0, 2.0], [6.4, 20, 8.5], { des: 0.3 }),
  S(END + 0.6, [4.2, -3.6, 2.2], [6.6, 20, 9], { glide: true, des: 0.3 }),
]);

// ---------- carteles ----------
const grande = (text, from, to, size, html) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px';
  if (html) { o.el.innerHTML = html; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '1000px'; o.el.style.lineHeight = '1.1'; } return o; };
grande('AVALANCHAS A PROPÓSITO', bajanT - 0.1, c[12] - 0.1, 78, 'AVALANCHAS<br>A PROPÓSITO');
grande('CANADÁ, DESDE 1958', canadaT - 0.1, c[15] - 0.1, 84, 'CANADÁ,<br>DESDE 1958');
tag({ text: 'Ruta cerrada', en: [0, BAR[1], 1.0], off: [-60, -330], from: cuidT, to: c[2] - 0.1 });
tag({ text: 'Cuadrilla', en: () => OB[1].punto(0, 1.95), off: [160, -230], from: cuadT, to: avT + 0.6 });
tag({ text: 'Tren', en: [TX, 12, 3.2], off: [180, -260], from: tunelT - 0.2, to: mont7T - 0.2 });
tag({ text: 'Ruta', en: [TX - 2, 17.6, 9.6], off: [-150, -220], from: mont7T + 0.1, to: c[8] - 0.1 });
tag({ text: 'Capa floja', en: () => mundo.localToWorld(slPunto(-3.2, capas[3].z0 + 0.25)), off: [80, -330], from: flojaT - 0.1, to: sueltaT + 0.3 });
tag({ text: 'Techo barrido', en: [HX - 3.3, 8.2, 4.2], off: [140, -300], from: escobaT, to: antesT - 0.1 });
tag({ text: 'Sin barrer', en: [HX + 3.3, 8.6, 5.2], off: [-120, -300], from: antesT + 0.1, to: enteroT - 0.1 });
tag({ text: 'A salvo', en: () => mundo.localToWorld(V(PIE + 4.4, 6.5, 1.8)), off: [0, -300], from: grande13T - 0.3, to: c[14] - 0.1 });

// ---------- sonidos ----------
sfx(0.02, 'roll', 0.3);
HITS.forEach(({ tf }) => { if (tf > 0.05) sfx(tf, 'boom', 0.6); if (tf + FLIGHT > 0.05) sfx(tf + FLIGHT, 'thud', 0.4); if (tf + FLIGHT + 0.2 > 0.3) sfx(tf + FLIGHT + 0.2, 'roll', 0.4); });
sfx(frenaT, 'hiss', 0.55); sfx(frenaT + 0.45, 'thud', 0.4);
sfx(bajoT - 0.55, 'roll', 0.7); sfx(bajoT + 0.75, 'roll', 0.6); sfx(at('mato', c[6]) - 1.2, 'riser_to', 0.5);
sfx(c[7] + 0.2, 'roll', 0.45);
sfx(sueltaT, 'roll', 0.75); sfx(llevaT + 0.1, 'thud', 0.6);
sfx(cierranT + 0.45, 'clang', 0.45); sfx(apuntT + 0.3, 'tap', 0.4);
sfx(techoT, 'puff', 0.4); sfx(enteroT - 0.6, 'riser_to', 0.5); sfx(enteroT + 0.1, 'thud', 0.8);
sfx(rompeT - 0.3, 'boom', 0.65); sfx(rompeT + 0.2, 'roll', 0.4);
sfx(c[14] + 0.3, 'roll', 0.4);
for (const h of HITS) { if (h.tf > 0) { k.destello(h.tf, 0.3, '#fff2c0', 0.35); k.sacudir(h.tf, 0.06, 0.4); } }
k.destello(rompeT - 0.3, 0.35, '#fff2c0', 0.5); k.sacudir(rompeT - 0.3, 0.08, 0.5); k.sacudir(enteroT + 0.05, 0.07, 0.5);

// ============================== línea de tiempo ==============================
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), dirCam = new THREE.Vector3();
const enBlender = o => mundo.worldToLocal(o.getWorldPosition(tmp2).clone());

function montana(t, on) {
  gM.visible = on; if (!on) { [SAm, SBm, CAM].forEach(p => p.posar(oculto)); return; }
  bandera.rotation.z = 0.12 * Math.sin(t * 2.2); bandera.children.forEach((m, i) => { m.position.y = 0.06 * Math.sin(t * 6 - i * 1.2); });
  // obús: puntería, retroceso y fogonazo
  const lf = ultimo(t), dt = t - lf, apunta = t >= c[10] && t < c[12] ? prog(t, apuntT, apuntT + 0.9) : 1;
  elev.rotation.x = rad(26 + 8 * apunta);
  recoil.position.y = dt >= 0 && dt < 1.2 ? -0.45 * Math.exp(-5 * dt) * Math.min(1, dt * 25 + 0.6) : 0;
  manivela.rotation.x = t >= apuntT && t < apuntT + 0.9 ? (t - apuntT) * 8 : 0;
  const B = enBlender(boca), fk = dt >= -0.02 && dt < 0.3 ? 1 - dt / 0.3 : 0;
  ver(fogon, fk > 0.02, B.x, B.y + 0.6, B.z + 0.35, 3.6 * fk + 0.6); fogon.material.rotation = t * 7;
  llamaEn(fogon2, t, B.x, B.y + 0.3, B.z - 0.3, fk > 0.02 ? 2.4 * fk : 0);
  HITS.forEach((h, i) => { const fx = fxDisp[i];
    explosion(t, h.tf, B, 2.4, fx.boca, i);
    explosion(t, h.tf + FLIGHT, h.A, 9, fx.imp, i + 2);
    fx.nube.forEach((n, j) => { const u = (t - h.tf - FLIGHT - 0.05 - j * 0.03) / 2.4; if (!(u > 0 && u < 1)) { n.m.visible = false; return; }
      const e = Math.sqrt(u); ver(n.m, true, h.A.x + Math.cos(n.a) * 7 * e, h.A.y - 3, h.A.z + Math.sin(n.a) * 5 * e + 4 * u, 7 + 11 * e, 7 + 11 * e, 0.9 * (1 - u * u)); });
    fx.bolas.forEach(b => { const u = lin(t, h.tf + FLIGHT + 0.15 + b.d * 0.6, h.tf + FLIGHT + 2.6 + b.d * 0.6); b.m.visible = u > 0 && t < h.tf + FLIGHT + 6;
      if (!b.m.visible) return; const e = 1 - (1 - u) ** 2, x = lerp(h.A.x, h.B.x, e) + b.dx * (0.3 + 0.7 * e), y = lerp(h.A.y, h.B.y, e);
      b.m.position.set(x, y - 1.5, altM(x, y) + 0.8 + 1.4 * Math.abs(Math.sin(t * 6 + b.dx)) * (1 - e)); b.m.rotation.set(t * 3, t * 2, 0); }); });
  // barrera: bajada en el arranque, subida mientras no se usa, baja con "cierran", sube al final
  const abierta = t < c[4] ? 0 : t < c[12] ? 1 - prog(t, cierranT - 0.1, cierranT + 0.6) : prog(t, c[14] + 0.1, c[14] + 0.7);
  brazo.rotation.y = abierta * rad(82);
  // camión
  const ty = TRY(t); gTruck.visible = ty < 80; gTruck.position.set(-1.7, ty, 0);
  gTruck.rotation.x = t < c[4] ? 0.025 * Math.exp(-5 * Math.max(0, t - frenaT - 0.45)) * Math.sin(Math.max(0, t - frenaT - 0.45) * 14) : 0;
  const grita = t >= gritaT - 0.1 && t < c[3] + 0.4, saluda = t >= c[14];
  if (gTruck.visible && ty > -30) CAM.posar(vivo({ x: -1.7 - 0.55, y: ty - 0.85, escala: 0.62, alto: 1.2 + (grita ? 0.04 * Math.abs(Math.sin(t * 14)) : 0),
    cara: saluda ? 'feliz' : grita ? 'enojado' : t > frenaT ? 'sorpresa' : 'normal', brazos: saluda ? 'saludo' : grita ? mezclar(ARRIBA, POSES.abierto, 0.5 + 0.5 * Math.sin(t * 10)) : 'quieto',
    ladeo: grita ? 8 * Math.sin(t * 12) : 0 }, t, 1));
  else CAM.posar(oculto);
  // soldado A (al lado del obús)
  const oidos = HITS.reduce((m, h) => Math.max(m, win(t, h.tf - 0.3, h.tf + 0.8, 0.12)), 0);
  const girando = t >= apuntT - 0.1 && t < disp10T - 0.35;
  let caraA = t < c[2] ? 'canchero' : t < c[3] ? 'serio' : t < c[4] ? 'canchero' : t < c[12] ? (girando ? 'serio' : 'feliz') : 'feliz';
  let brA = t >= c[3] && t < c[4] ? mezclar(POSES.jarras, POSES.saludo, prog(t, esoT - 0.1, esoT + 0.2) * (1 - prog(t, esoT + 0.8, c[4]))) : girando ? MANIVELA(t) : saluda && t < milT ? 'saludo' : 'quieto';
  if (oidos > 0.05) { brA = mezclar(typeof brA === 'string' ? POSES[brA] : brA, OIDOS, oidos); caraA = 'serio'; }
  SAm.posar(vivo({ x: SAX, y: SAY, cara: caraA, brazos: brA, ladeo: t >= c[3] && t < c[4] ? 10 * Math.sin((t - c[3]) * 3) : 0, aplastar: settle(t, lf + 0.02, 0.06) }, t, 2));
  // soldado B: guardia de la barrera; con "cierran" la baja y va a cargar el proyectil
  casquillo.visible = false;
  let pb;
  if (t >= c[10] && t < c[12]) {
    if (t < cierranT + 0.7) pb = { x: GUARDIA[0], y: GUARDIA[1], cara: 'serio', brazos: mezclar(POSES.quieto, POSES.senala, prog(t, cierranT - 0.2, cierranT + 0.2)) };
    else if (t < apuntT - 0.25) pb = { ...camina(t, cierranT + 0.7, apuntT - 0.25, GUARDIA[0], CARGA[0], lerp(GUARDIA[1], CARGA[1], lin(t, cierranT + 0.7, apuntT - 0.25))), cara: 'normal' };
    else pb = { x: CARGA[0], y: CARGA[1], cara: t < disp10T - 0.3 ? 'serio' : 'sorpresa', brazos: t < disp10T - 0.4 ? CARGA_P : 'quieto' };
    if (t >= apuntT - 0.25 && t < disp10T - 0.4) { const h = manoMundo(SBm, CARGA_P); casquillo.visible = true; casquillo.position.set(h.x - 0.12, h.y - 0.05, h.z + 0.05); casquillo.rotation.set(0, 0, rad(90)); }
  } else pb = { x: GUARDIA[0], y: GUARDIA[1], cara: t < c[2] ? 'normal' : t < c[4] ? 'sorpresa' : 'feliz', brazos: t >= c[14] && t < c[14] + 0.9 ? POSES.senala : t >= c[2] && t < c[3] ? ENCOGE : 'quieto' };
  if (oidos > 0.05) { pb.brazos = mezclar(typeof pb.brazos === 'string' ? POSES[pb.brazos] : (pb.brazos || POSES.quieto), OIDOS, oidos); pb.cara = 'serio'; }
  SBm.posar(vivo(pb, t, 3));
}

function noche(t, on) {
  gN.visible = on; if (!on) { OB.forEach(p => p.posar(oculto)); return; }
  const WAVE0 = bajoT + 0.75, WAVE1 = WAVE0 + 1.1, cubre = t > WAVE0 + 0.35;
  humoLoco.forEach((h, i) => { const u = (t * 0.5 + h.f) % 1; ver(h.m, true, NX - 6.2 + 2.4 + u * 1.2, 5.65 + 0.3 * Math.sin(i), 3.6 + u * 3.2, 0.5 + 1.4 * u, 0.5 + 1.4 * u, 0.55 * (1 - u)); });
  const cav = prog(t, c[5], bajoT); monton.scale.set(1 - 0.3 * cav, 1, 1 - 0.4 * cav); monton.visible = !cubre;
  FAROLES.forEach((f, i) => { const apaga = t > WAVE0 + 0.25 + i * 0.12; f.l.intensity = apaga ? 0 : f.k0 * (0.9 + 0.1 * Math.sin(t * 13 + i * 2)); f.vid.material.emissiveIntensity = apaga ? 0 : 2.0; });
  locoLuz.intensity = t > WAVE0 + 0.4 ? 0 : 26;
  OB.forEach((P, i) => { const [x, y] = OBPOS[i];
    if (t > WAVE0 + 0.2 + i * 0.1) { P.posar(oculto); palas[i].visible = false; return; }
    const alarma = prog(t, laderaT - 0.1 + i * 0.12, laderaT + 0.3 + i * 0.12), ph = 0.5 + 0.5 * Math.sin(t * 4.2 + i * 1.7);
    const br = alarma > 0.5 ? ARRIBA : mezclar(PALEA, mezclar(PALEA, ACERCA, 0.4), ph);
    P.posar(vivo({ x, y, cara: alarma > 0.5 ? 'sorpresa' : i === 1 && t > avT - 0.2 && t < viasT ? 'serio' : 'normal', brazos: br, inclina: (1 - alarma) * 6 * ph, alto: hop(t, laderaT + 0.15 + i * 0.12, 0.12, 0.35) }, t, i * 1.3));
    const h = manoMundo(P, br), pg = palas[i]; pg.visible = true; pg.position.copy(h);
    pg.rotation.set(0, alarma > 0.5 ? rad(160) : rad(-25 - 25 * ph), Math.atan2(camera.position.x - x, -(camera.position.y - y)), 'ZYX'); });
  avalancha.forEach(a => { const u = lin(t, bajoT - 0.55 + a.d * 0.5, WAVE1 + a.d * 0.5); a.m.visible = u > 0 && t < c[7];
    if (!a.m.visible) return; const e = 1 - (1 - u) ** 1.6, y = lerp(48, 2 + 6 * a.d, e), x = NX + 3 + a.x * (0.4 + 0.6 * e), z = 0.1 + smooth((y - 12) / 55) * 46 + 1.0 + a.z;
    a.m.position.set(x, y, Math.max(z, 1.0 + a.z * 0.6) + 0.6 * Math.abs(Math.sin(t * 5 + a.x))); a.m.rotation.set(t * 3 + a.x, t * 2, 0); });
  polvoN.forEach(p => { const u = lin(t, bajoT - 0.4 + p.d * 0.5, WAVE1 + 0.8 + p.d * 0.5), y = lerp(46, 1, u), z = 0.1 + smooth((y - 12) / 55) * 46 + 2.5;
    ver(p.m, u > 0 && u < 1, NX + 3 + p.x, y - 1, Math.max(z, 2.5), 4 + 3 * u, 4 + 3 * u, 0.6 * (1 - u)); });
  tapado.visible = cubre;
  const despues = t >= WAVE1 + 0.15, s = back(lin(t, WAVE1 + 0.15, WAVE1 + 0.55));
  cruz.visible = palaClavada.visible = despues; cruz.scale.setScalar(Math.max(0.001, s));
  if (despues) { palaClavada.position.set(NX + 2.5, 1.0, 1.55); palaClavada.rotation.set(0, rad(12), Math.atan2(camera.position.x - NX - 2.5, -(camera.position.y - 1.0)), 'ZYX'); palaClavada.scale.setScalar(Math.max(0.001, s)); }
}

function tunel(t, on) {
  gT.visible = on; if (!on) return;
  const y = TREN_Y(t); tren.position.set(TX, y, 0);
  humoTren.forEach((h, i) => { const u = (t * 0.9 + h.f) % 1, py = y + 2.4 + u * -1.5; ver(h.m, py < 12.2, TX + 0.2 * Math.sin(i * 2), py, 3.9 + u * 2.6, 0.6 + 1.6 * u, 0.6 + 1.6 * u, 0.6 * (1 - u)); });
  autosT.forEach((a, i) => { const s = ((t - c[7]) * 9 + i * 20) % 60; a.g.position.x = TX + a.d * (s - 30); });
}

function corte(t, on) {
  gC.visible = on; if (!on) return;
  const segunda = t >= c[13];
  const POP = [c[8] - 1, c[8] - 1, at('juntando', c[8]) - 0.1, capaT, sobreT, capa2T];
  capas.forEach((cp, i) => { const s = segunda ? 1 : i < 2 ? 1 : back(lin(t, POP[i] - 0.1, POP[i] + 0.3)); cp.g.visible = s > 0.01; cp.g.scale.z = Math.max(s, 0.001); });
  const fr = segunda ? win(t, c[13], rompeT, 0.1) : win(t, algunaT - 0.1, sueltaT + 0.4, 0.15);
  marcoRojo.visible = fr > 0.02 && Math.sin(t * 12) > -0.4; rojoE.emissiveIntensity = 1.4 * fr;
  const suelta = !segunda ? lin(t, sueltaT - 0.05, sueltaT + 1.8) : 0, rompe = segunda ? prog(t, rompeT - 0.15, rompeT + 0.5) : 0, chica = segunda ? lin(t, rompeT + 0.1, dejaT + 1.0) : 0;
  capas.forEach((cp, li) => {
    const mueve = li >= 3 && ((!segunda && suelta > 0) || (segunda && rompe > 0));
    cp.entera.visible = !mueve; cp.segs.forEach(s => { s.visible = mueve; });
    if (!mueve) return;
    cp.segs.forEach((s, j) => { const bx = -8 + SEGW * (j + 0.5);
      if (!segunda) { const e = suelta ** 1.7 * (1 + 0.08 * j), off = bx + 9 * e, cae = Math.max(0, off - 8);
        s.position.set(off, 0.1 * Math.sin(j * 2.1 + li), -cae * 0.9 - 0.25 * cae * cae); s.rotation.set(0, 0.5 * cae + 0.1 * e * Math.sin(j + li), 0); s.visible = cae < 6; }
      else { const cerca = j <= 3 ? 1 : 0.3, dx = li === 3 ? 0.16 * rompe * (j - 3.5) : 1.6 * cerca * (1 - (1 - chica) ** 2);
        s.position.set(bx + dx, 0, li === 3 ? 0.05 * rompe * Math.sin(j * 4.1) : 0); s.rotation.set(0, li === 3 ? 0.2 * rompe * Math.sin(j * 2.3 + 1) : 0.06 * cerca * chica, 0);
        s.scale.z = li > 3 ? Math.max(0.001, 1 - 0.55 * prog(t, rompeT + 0.2, dejaT + 0.9) * cerca) : 1; } }); });
  // polvo de nieve que se levanta al soltarse / la explosión
  const p0 = segunda ? slPunto(-4, TOPE + 0.3) : slPunto(4, TOPE), t0 = segunda ? rompeT - 0.25 : sueltaT + 0.3;
  polvoC.forEach(p => { const u = (t - t0 - (p.a % 1) * 0.3) / 1.8; ver(p.m, u > 0 && u < 1, p0.x + Math.cos(p.a) * 3 * Math.sqrt(u) + (segunda ? 0 : 5 * u), p0.y - 1.5, p0.z + Math.abs(Math.sin(p.a)) * 2 * Math.sqrt(u) - (segunda ? 0 : 3 * u), 1.2 + 2.5 * u, 1.2 + 2.5 * u, 0.8 * (1 - u)); });
  if (segunda) { const e = slPunto(-4, TOPE + 0.3); explosion(t, rompeT - 0.3, e, 4.6, explC, 1);
    llamasC.forEach((m, i) => llamaEn(m, t, e.x - 0.8 + i * 0.8, e.y - 0.6, e.z - 0.4, 2.6 * back(lin(t, rompeT - 0.3, rompeT)) * (1 - prog(t, rompeT + 0.2, rompeT + 0.6)), i)); }
  else { explC.forEach(m => { m.visible = false; }); llamasC.forEach(m => { m.visible = false; }); }
  autosC.forEach((a, i) => { const emp = !segunda ? prog(t, llevaT - 0.1 + i * 0.2, llevaT + 0.8 + i * 0.2) : 0;
    a.g.position.set(a.x + 2.2 * emp, a.y - 0.6 * emp * (i ? -1 : 1), 0.25 * Math.abs(Math.sin(emp * Math.PI))); a.g.rotation.set(0, -0.35 * emp, 0.5 * emp); });
}

function casas(t, on) {
  gH.visible = on; if (!on) { VEC.posar(oculto); return; }
  humoChim.forEach((h, i) => { const u = (t * 0.45 + h.f) % 1; ver(h.m, true, HX - 3.3 + 1.4 + 0.4 * Math.sin(u * 4 + i), 11.2, 7.4 + u * 3, 0.4 + 1.2 * u, 0.4 + 1.2 * u, 0.6 * (1 - u)); });
  // casa A: la barren
  const barrido = prog(t, c[12], antesT + 0.5);
  casaA.paneles.forEach(P => { const h = P.s < 0 ? lerp(0.55, 0.12, barrido) : 0.35; P.nv.scale.z = h; P.nv.position.z = 0.09 + h / 2; });
  pilaSuelo.scale.set(1.3 + 0.8 * barrido, 0.8 + 0.4 * barrido, 0.35 + 0.35 * barrido);
  // casa B: se carga, se comba y se viene abajo
  const carga = prog(t, c[12], enteroT - 0.1), cae = prog(t, enteroT - 0.05, enteroT + 0.35);
  casaB.paneles.forEach(P => { const h = 0.5 + 1.3 * carga; P.nv.scale.z = h; P.nv.position.z = 0.09 + h / 2;
    P.p.rotation.x = -P.s * rad(41 - 10 * carga - 66 * cae) + 0.02 * Math.sin(t * 25) * win(t, antesT, enteroT, 0.2) * P.s; });
  casaB.cumbrera.position.z = 6.35 - 0.25 * carga - 3.7 * cae;
  escombros.visible = t > enteroT + 0.15; casaB.chim.position.z = 6.0 - 3.2 * cae; casaB.chim.rotation.y = 0.5 * cae;
  polvoH.forEach(p => { const u = (t - enteroT - 0.1 - (p.a % 1) * 0.2) / 1.6; ver(p.m, u > 0 && u < 1, HX + 3.3 + Math.cos(p.a) * 4.2 * Math.sqrt(u), 7.4, 4.0 + Math.abs(Math.sin(p.a)) * 3.0 * Math.sqrt(u), 1.6 + 3.2 * u, 1.6 + 3.2 * u, 0.9 * (1 - u)); });
  // el vecino de la bufanda y la escoba
  const vx = HX - 4.3, vy = 5.4, mira = t > antesT - 0.15, sw = Math.sin(t * 7);
  const br = mira ? mezclar(BARRE, ARRIBA, prog(t, enteroT, enteroT + 0.2)) : BARRE;
  VEC.posar(vivo({ x: vx, y: vy, cara: t > enteroT ? 'sorpresa' : mira ? 'triste' : t > escobaT ? 'feliz' : 'canchero', brazos: br, inclina: mira ? 0 : 5 * sw, alto: hop(t, enteroT + 0.05, 0.15, 0.35) }, t, 4));
  const h = manoMundo(VEC, br), punta = mira ? V(h.x + 0.3, h.y + 0.6, h.z + 1.6) : V(HX - 3.4 + 0.5 * sw, 7.55, 4.35 + 0.15 * sw), d = punta.clone().sub(h);
  escoba.visible = true; escoba.position.copy(h).addScaledVector(d, -0.08); escoba.scale.set(1, 1, d.length() * 1.08); escoba.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  pedazos.forEach((m, i) => { const u = ((t - c[12]) * 1.2 + i / pedazos.length) % 1; m.visible = t < antesT + 0.6;
    m.position.set(HX - 3.6 + 0.4 * Math.sin(i * 2.7), 7.4 - 0.3 * u, 4.0 - 3.8 * u * u + 0.1); m.rotation.set(t * 3 + i, 0, 0); });
}

const luzBase = L.luz.intensity, colorBase = L.luz.color.clone(), envBase = scene.environmentIntensity, nieblaBase = scene.fog.color.clone();
k.run(t => {
  const nocheOn = onN(t);
  L.luz.intensity = nocheOn ? 0.55 : luzBase; L.luz.color.copy(nocheOn ? new THREE.Color(0.55, 0.65, 1.0) : colorBase);
  scene.environmentIntensity = nocheOn ? 0.05 : envBase; scene.fog.color.copy(nocheOn ? new THREE.Color(0.02, 0.02, 0.05) : nieblaBase);
  montana(t, onM(t)); noche(t, nocheOn); tunel(t, onT(t)); corte(t, onC(t)); casas(t, onH(t));
  // copos alrededor de la cámara
  const cp = camera.position; camera.getWorldDirection(dirCam); const f = mundo.worldToLocal(camera.getWorldPosition(tmp).add(dirCam)).sub(cp).normalize();
  copos.forEach((o, i) => { const d = o.d, u = (d[1] + t * (0.12 + 0.06 * d[2])) % 1, dist = 2 + d[0] * 9;
    ver(o.m, true, cp.x + f.x * dist + (d[2] - 0.5) * dist * 0.9 + 0.2 * Math.sin(t * 1.3 + i), cp.y + f.y * dist + (d[0] - 0.5) * 2, cp.z + 3.2 - 6.4 * u, 0.035 + 0.02 * d[2], 0.035 + 0.02 * d[2], nocheOn ? 0.5 : 0.9); });
});
