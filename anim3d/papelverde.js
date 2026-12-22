// "Cuatro hermanos enfermaron en su CUARTO… y lo único que los mataba estaba colgado en la pared" (misterios, lote l2d-2).
// Caso Turner, Limehouse (Londres), 1862. Look fondo 3D + personajes 2D (lib/look2d.js).
// Coordenadas de Blender: x derecha, y hacia el fondo, z arriba. Decorados, lado a lado en x:
//   CUARTO (0): el cuarto de los chicos, empapelado de verde brillante; dos camas, la ventana al fondo, la puerta a la izquierda.
//   CALLE (60): la calle de casas de ladrillo; los chicos del barrio juegan sanos; la puerta de los Turner a la derecha.
//   LAB (-60): la mesa del médico: el pedazo de papel, el frasco que hierve y el tarro de ARSÉNICO.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, back, popIn, hop, settle, vivo, camina, habla, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ, SOPLA } from '/lib/look2d_kit.js';

const k = await montar('papelverde');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(31), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const CX = 60, LX = -60;                                   // calle y laboratorio

// ---------- tiempos ----------
const ningunT = at('ningun'), difT = at('difteria', c[1]);
const empT = at('empeoran', c[2]), cuestaT = at('cuesta', c[2]);
const muerenT = at('mueren', c[3]);
const chicaT = at('chica', c[4]), empiezaT = at('empieza', c[4]);
const respT = at('respetados', c[5]);
const vecinoT = at('vecino', c[6]), adentroT = at('adentro', c[6]), loT = at('lo', c[6] + 1.0);
const cuartoT = at('cuarto', c[7]);
const verdeT = at('verde', c[8]), modaT = at('color', c[8]);
const arrT = at('arrancaban', c[9]), lamT = at('lamian', c[9]);
const pedazoT = at('pedazo', c[10]), analizaT = at('analiza', c[10]);
const fabT = at('fabricaba', c[11]), ARS = at('arsenico', c[11]);
const polvT = at('polvillo', c[12]), respiT = at('respiraban', c[12]);
const cajaT = at('caja', c[13]), venenoT = at('veneno', c[13]);
const dosisT = at('dosis', c[14]);
const escT = at('escandalizo', c[15]);
const paredT = at('pared', c[16]);

// ---------- materiales ----------
const [adoquin, vereda, ladrillo, ladrilloOsc, tablas, pisoCuarto, revoque, chapa] = await Promise.all([
  L.pbr('cobblestone_01', 0.8), L.pbr('asphalt_02', 0.25, [1.05, 1.0, 0.95]), L.pbr('brick_wall_001', 0.3, [1.5, 1.3, 1.15]),
  L.pbr('brick_wall_001', 0.3, [1.1, 0.95, 0.85]), L.pbr('brown_planks_05', 0.4, [1.4, 1.2, 1.0]), L.pbr('brown_planks_05', 0.5, [1.3, 1.15, 0.95]),
  L.pbr('beige_wall_001', 0.25, [1.6, 1.45, 1.2]), L.pbr('corrugated_iron', 0.3, [0.75, 0.68, 0.62])]);
const marco = liso([0.16, 0.12, 0.08], 0.6), vidrio = liso([0.03, 0.04, 0.05], 0.06, [1.0, 0.85, 0.55], 0.3);
const madera = toon([0.48, 0.30, 0.16], 0.68), maderaOsc = toon([0.32, 0.19, 0.10], 0.68), sabana = toon([0.94, 0.92, 0.86], 0.8), manta = toon([0.72, 0.36, 0.24], 0.7);
const almohada = toon([0.98, 0.97, 0.93], 0.85), yeso = toon([0.86, 0.80, 0.68], 0.78), vidrioT = toon([0.70, 0.88, 0.95], 0.85);
// el empapelado: verde de Scheele con un dibujo de hojas, que se lee también a la sombra (emisivo suave)
const papelTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#3fb54a'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#2a8a36'; g.lineWidth = 5; for (const x of [0, 128]) { g.beginPath(); g.moveTo(x + 64, 0); g.lineTo(x + 64, 256); g.stroke(); }
  const hoja = (x, y, s, rot, col) => { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.ellipse(0, 0, 10 * s, 24 * s, 0, 0, 7); g.fillStyle = col; g.fill(); g.restore(); };
  for (const [x, y] of [[64, 64], [192, 192], [64, 192 + 256], [192, -64]]) for (const yy of [y, y - 256, y + 256]) {
    hoja(x, yy, 1.4, 0, '#1f7a2c'); hoja(x - 22, yy + 10, 1.0, -0.8, '#6fd66a'); hoja(x + 22, yy + 10, 1.0, 0.8, '#6fd66a');
    g.beginPath(); g.arc(x, yy - 34, 7, 0, 7); g.fillStyle = '#d8f05a'; g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })();
const papel = new THREE.MeshStandardMaterial({ map: papelTex, emissiveMap: papelTex, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: 0.42, roughness: 0.9 });
papel.userData.escala = 1.1;
const papelSuelto = new THREE.MeshBasicMaterial({ map: papelTex, side: THREE.DoubleSide });
await Promise.all([L.cargarPiezas(), L.cargarObjetos(['wooden_bucket_01', 'wooden_crate_01', 'Barrel_01', 'metal_trash_can', 'hand_truck', 'industrial_wall_lamp'])]);
const { bolaTex, llamaTex, chispaTex, figura, ver, llamaEn, manoMundo } = efectos(L);
const { ventana, arbol, HOJA, copas } = decorado(L, { marco, vidrio, repisa: ladrillo });

// ============================== CUARTO ==============================
const gCuarto = en(new THREE.Group()); mundo.add(gCuarto);
const AX = -1.75, BX = 1.65, CAMA_Y = 3.9, KY = 4.55;      // camas: A (izq.) y B (der.); los chicos sentados contra la cabecera
caja([7.4, 8.4, 0.2], [0, 1.6, -0.1], pisoCuarto);
// pared del fondo (con hueco de ventana) empapelada; zócalo de madera
const pFondo = (x0, x1, z0, z1) => caja([x1 - x0, 0.3, z1 - z0], [(x0 + x1) / 2, 5.65, (z0 + z1) / 2], papel);
pFondo(-3.7, 3.7, 0, 1.25); pFondo(-3.7, 3.7, 2.65, 3.3); pFondo(-3.7, -0.65, 1.25, 2.65); pFondo(0.65, 3.7, 1.25, 2.65);
caja([7.4, 0.06, 0.22], [0, 5.48, 0.11], maderaOsc);
caja([0.09, 0.12, 1.4], [0, 5.5, 1.95], marco); caja([1.3, 0.12, 0.09], [0, 5.5, 1.95], marco); for (const z of [1.25, 2.65]) caja([1.42, 0.14, 0.1], [0, 5.5, z], marco);
caja([1.5, 0.35, 0.08], [0, 5.38, 1.2], madera);
// paredes laterales (la izquierda con la puerta) y techo
caja([0.3, 7.6, 3.3], [3.85, 1.95, 1.65], papel);
caja([0.3, 4.3, 3.3], [-3.85, 3.6, 1.65], papel); caja([0.3, 1.9, 3.3], [-3.85, -1.05, 1.65], papel); caja([0.3, 1.4, 0.9], [-3.85, 0.8, 2.85], papel);
caja([0.12, 0.12, 2.4], [-3.72, 0.1, 1.2], marco); caja([0.12, 0.12, 2.4], [-3.72, 1.5, 1.2], marco); caja([0.12, 1.5, 0.12], [-3.72, 0.8, 2.4], marco);
const hoja = caja([0.06, 1.3, 2.3], [0, 0, 1.15], maderaOsc); const puertaG = new THREE.Group(); puertaG.position.set(-3.75, 1.45, 0); gCuarto.add(puertaG); puertaG.add(hoja); hoja.position.set(0, -0.65, 1.15);
caja([7.8, 8.0, 0.2], [0, 1.9, 3.4], tablas);
for (const y of [0.5, 2.5, 4.5]) caja([7.4, 0.22, 0.25], [0, y, 3.2], maderaOsc);
// las camas: armazón, colchón, almohada, manta y el bulto de la manta que tapa las piernas de los chicos
function cama(x, ancho) {
  for (const [dx, dy] of [[-1, 0], [1, 0]]) { caja([0.08, 0.08, 1.1], [x + dx * (ancho / 2 - 0.04), 5.1, 0.55], maderaOsc); caja([0.08, 0.08, 0.6], [x + dx * (ancho / 2 - 0.04), 2.75, 0.3], maderaOsc); }
  caja([ancho, 0.07, 0.5], [x, 5.1, 0.85], madera); caja([ancho, 2.4, 0.22], [x, CAMA_Y, 0.34], madera);
  caja([ancho - 0.06, 2.3, 0.14], [x, CAMA_Y, 0.52], sabana); caja([ancho - 0.2, 0.35, 0.16], [x, 4.85, 0.66], almohada);
  caja([ancho + 0.04, 1.55, 0.06], [x, 3.35, 0.6], manta); caja([ancho + 0.04, 0.06, 0.34], [x, 2.6, 0.45], manta);
  const bulto = caja([ancho - 0.04, 0.28, 0.5], [x, 4.2, 0.85], manta); return bulto;
}
cama(AX, 1.4); cama(BX, 1.4);
// la mesita con la vela, la silla y el balde
caja([0.55, 0.45, 0.06], [-0.05, 5.0, 0.72], madera); for (const [dx, dy] of [[-0.22, -0.17], [0.22, -0.17], [-0.22, 0.17], [0.22, 0.17]]) caja([0.05, 0.05, 0.7], [-0.05 + dx, 5.0 + dy, 0.35], maderaOsc);
cil(0.05, 0.2, [-0.12, 5.0, 0.85], almohada, 12); cil(0.11, 0.02, [-0.12, 5.0, 0.76], toon([0.7, 0.6, 0.3], 0.7), 16);
const jarra = cil(0.1, 0.24, [0.1, 5.0, 0.87], toon([0.9, 0.9, 0.95], 0.8), 14);
traer('wooden_bucket_01', [2.9, 2.2, 0], 0.4); traer('wooden_crate_01', [-3.0, 4.6, 0], 0.3, 0.8);
caja([0.5, 0.5, 0.05], [3.0, 4.4, 0.5], madera); for (const [dx, dy] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) caja([0.05, 0.05, 0.5], [3.0 + dx, 4.4 + dy, 0.25], maderaOsc); caja([0.5, 0.05, 0.6], [3.0, 4.63, 0.8], madera);
// cuadrito en la pared
caja([0.7, 0.05, 0.55], [-2.3, 5.47, 2.2], madera); caja([0.58, 0.05, 0.43], [-2.3, 5.45, 2.2], toon([0.55, 0.75, 0.95], 0.8));
// el papel arrancado al lado de las camas: manchas de yeso con bordes de papel que cuelgan
const ROTOS = [[AX - 0.95, 1.05, 0.55], [AX + 0.85, 1.25, 0.45], [BX + 0.9, 1.1, 0.6], [BX - 0.85, 0.95, 0.4]];
const tiras = [];
ROTOS.forEach(([x, z, s], i) => { for (let j = 0; j < 5; j++) caja([s * entre(0.35, 0.7), 0.02, s * entre(0.3, 0.6)], [x + entre(-0.2, 0.2) * s, 5.49, z + entre(-0.2, 0.2) * s], yeso, [0, entre(-0.6, 0.6), 0]);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.42).translate(0, -0.21, 0).rotateX(Math.PI / 2), papelSuelto); m.position.set(x + s * 0.3, 5.46, z + s * 0.3); m.rotation.y = 0.3; gCuarto.add(m); tiras.push(m); });
// la tira que tiene la más chica en la mano, y los pedacitos en la sábana
const tiraMano = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.26).rotateX(Math.PI / 2), papelSuelto); gCuarto.add(tiraMano);
for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.08), papelSuelto); m.position.set((i % 2 ? AX : BX) + entre(-0.5, 0.5), entre(2.9, 3.9), 0.64); m.rotation.z = entre(0, 6); gCuarto.add(m); }
// el polvillo verde que flota (crece en la explicación)
const NP = 700, polvoGeo = new THREE.BufferGeometry(), pPos = new Float32Array(NP * 3);
const POL = Array.from({ length: NP }, () => ({ x: entre(-3.4, 3.4), y: entre(1.0, 5.3), z: entre(0.4, 3.0), f: entre(0, 9), v: entre(0.5, 1.3) }));
polvoGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const polvo = new THREE.Points(polvoGeo, new THREE.PointsMaterial({ size: 0.06, map: bolaTex, transparent: true, depthWrite: false, color: new THREE.Color(0.55, 1.6, 0.45), opacity: 0.9 }));
polvo.frustumCulled = false; gCuarto.add(polvo);
const rayoLuz = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 4.2).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.95, 0.7), transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide }));
rayoLuz.position.set(0.3, 4.0, 1.6); rayoLuz.rotation.x = rad(-38); gCuarto.add(rayoLuz);
const llamaVela = figura(llamaTex, [1, 1, 1], gCuarto);
const tos = Array.from({ length: 8 }, () => figura(bolaTex, [0.9, 0.9, 0.92], gCuarto));

// ============================== CALLE ==============================
const gCalle = en(new THREE.Group()); mundo.add(gCalle);
caja([6.4, 50, 0.2], [CX, 8, -0.1], adoquin);
for (const x of [-3.9, 3.9]) caja([1.6, 50, 0.28], [CX + x, 8, 0.04], vereda);
for (const x of [-3.12, 3.12]) caja([0.12, 50, 0.3], [CX + x, 8, 0.04], vereda);
const FACH = 4.7;
for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
  const y = -10 + i * 6.2, h = entre(6.5, 8.0), mat = i % 2 ? ladrillo : ladrilloOsc;
  caja([4, 6.1, h], [CX + s * (FACH + 2), y, h / 2], mat); caja([4.3, 6.3, 0.3], [CX + s * (FACH + 2), y, h + 0.1], ladrilloOsc);
  cil(0.3, 1.2, [CX + s * (FACH + 2.6), y + 1.8, h + 0.6], ladrilloOsc, 12);
  ventana(CX + s * (FACH + 0.03), y - 1.5, 2.9, 1.1, 1.6, s); ventana(CX + s * (FACH + 0.03), y + 1.5, 2.9, 1.1, 1.6, s);
  ventana(CX + s * (FACH + 0.03), y - 1.5, 5.4, 1.1, 1.5, s); ventana(CX + s * (FACH + 0.03), y + 1.5, 5.4, 1.1, 1.5, s);
  caja([0.15, 1.1, 2.2], [CX + s * (FACH - 0.02), y, 1.25], i === 2 && s > 0 ? toon([0.15, 0.32, 0.22], 0.7) : tablas);
  caja([0.5, 1.4, 0.12], [CX + s * (FACH - 0.2), y, 2.45], chapa);
}
const PUERTA = V(CX + FACH - 0.1, 2.4, 0);                    // la puerta de los Turner (verde oscuro), casa i = 2 de la derecha
caja([0.6, 1.6, 0.18], [CX + FACH - 0.3, 2.4, 0.09], vereda);
caja([22, 1.0, 6.5], [CX, 33, 3.25], ladrilloOsc); cil(0.8, 16, [CX - 4, 37, 8], ladrillo); cil(0.95, 0.5, [CX - 4, 37, 16], marco);
for (const [x, y] of [[-3.2, -4], [3.2, 12], [-3.2, 18]]) { cil(0.06, 3.6, [CX + x, y, 1.8], marco, 8); caja([0.35, 0.35, 0.5], [CX + x, y, 3.8], vidrio); caja([0.45, 0.45, 0.08], [CX + x, y, 4.1], marco); }
traer('Barrel_01', [CX + 3.6, 6.2, 0.18], 0.4); traer('wooden_crate_01', [CX - 3.7, 4.4, 0.18], 0.3); traer('hand_truck', [CX - 3.5, 9.0, 0.18], 2.4); traer('metal_trash_can', [CX + 3.6, -1.2, 0.18], 0.4);
for (const y of [5, 14]) cable([CX - FACH, y, 5.0], [CX + FACH, y + 1, 5.2], 0.5);
const ropaColgada = []; { const p = cable([CX - FACH, 9.5, 4.6], [CX + FACH, 10.0, 4.8], 0.6); const COL = [[0.9, 0.9, 0.85], [0.75, 0.25, 0.2], [0.3, 0.45, 0.8], [0.9, 0.8, 0.4]];
  for (let i = 1; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6).translate(0, -0.3, 0).rotateX(Math.PI / 2), plano(COL[i % 4])); m.position.copy(p(i / 9)); m.castShadow = true; gCalle.add(m); ropaColgada.push(m); } }
const pelota = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 12), toon([0.85, 0.15, 0.12], 0.7)); pelota.castShadow = true; gCalle.add(pelota);
const papelCalle = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26).rotateX(Math.PI / 2), papelSuelto); gCalle.add(papelCalle);

// ============================== LAB ==============================
const gLab = en(new THREE.Group()); mundo.add(gLab);
caja([7, 7, 0.2], [LX, 2, -0.1], pisoCuarto);
const pLab = (x0, x1, z0, z1) => caja([x1 - x0, 0.3, z1 - z0], [LX + (x0 + x1) / 2, 4.9, (z0 + z1) / 2], revoque);
pLab(-3.5, 3.5, 0, 1.3); pLab(-3.5, 3.5, 2.7, 3.4); pLab(-3.5, 0.9, 1.3, 2.7); pLab(2.5, 3.5, 1.3, 2.7);
caja([0.08, 0.12, 1.4], [LX + 1.7, 4.75, 2.0], marco); caja([1.6, 0.12, 0.08], [LX + 1.7, 4.75, 2.0], marco); for (const z of [1.3, 2.7]) caja([1.7, 0.14, 0.1], [LX + 1.7, 4.75, z], marco);
caja([0.3, 6, 3.4], [LX - 3.6, 2, 1.7], revoque); caja([0.3, 6, 3.4], [LX + 3.6, 2, 1.7], revoque); caja([7.4, 6.4, 0.2], [LX, 2, 3.5], tablas);
// estantes con frascos
const FRASCOS = [[0.85, 0.3, 0.2], [0.25, 0.5, 0.85], [0.95, 0.75, 0.2], [0.55, 0.3, 0.7], [0.3, 0.7, 0.35], [0.9, 0.9, 0.9]].map(x => toon(x, 0.7));
for (const z of [1.4, 2.05]) { caja([2.6, 0.35, 0.05], [LX - 1.6, 4.6, z], madera); for (let i = 0; i < 7; i++) { const h = entre(0.18, 0.34); cil(entre(0.06, 0.1), h, [LX - 2.7 + i * 0.36, 4.6, z + h / 2 + 0.03], FRASCOS[i % 6], 12); } }
// la mesa
caja([2.6, 1.1, 0.08], [LX, 1.6, 0.94], madera); for (const [dx, dy] of [[-1.2, -0.45], [1.2, -0.45], [-1.2, 0.45], [1.2, 0.45]]) caja([0.08, 0.08, 0.9], [LX + dx, 1.6 + dy, 0.45], maderaOsc);
const FR = V(LX + 0.45, 1.45, 0.98);                        // el frasco sobre el mechero
caja([0.06, 0.06, 0.5], [FR.x + 0.3, FR.y, FR.z + 0.25], marco); caja([0.36, 0.05, 0.04], [FR.x + 0.14, FR.y, FR.z + 0.44], marco);
cil(0.08, 0.12, [FR.x, FR.y, FR.z + 0.06], marco, 14);
const frasco = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshStandardMaterial({ color: new THREE.Color(0.75, 0.92, 1.0), transparent: true, opacity: 0.5, roughness: 0.1 }));
frasco.position.set(FR.x, FR.y, FR.z + 0.42); gLab.add(frasco); cil(0.045, 0.2, [FR.x, FR.y, FR.z + 0.64], vidrioT, 12);
const liquido = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 10), toon([0.3, 0.75, 0.3], 0.8)); liquido.position.set(FR.x, FR.y, FR.z + 0.39); liquido.scale.z = 0.6; gLab.add(liquido);
const llamaMech = figura(llamaTex, [1, 1, 1], gLab), burbujas = Array.from({ length: 8 }, (_, i) => ({ m: figura(bolaTex, [1.2, 1.4, 1.2], gLab), f: i / 8 }));
const papelLab = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26).rotateX(Math.PI / 2), papelSuelto); gLab.add(papelLab);
const PAPEL_MESA = V(LX - 0.25, 1.35, 0.99);
// el tarro de ARSÉNICO (aparece en el impacto)
const gTarro = new THREE.Group(); gTarro.position.set(LX - 1.05, 1.3, 0.98); gLab.add(gTarro);
cil(0.2, 0.42, [0, 0, 0.21], toon([0.25, 0.65, 0.3], 0.75), 20, gTarro); cil(0.22, 0.06, [0, 0, 0.45], maderaOsc, 20, gTarro);
caja([0.34, 0.02, 0.18], [0, -0.2, 0.22], almohada, [0, 0, 0], gTarro);
const etiqueta = texto('ARSÉNICO', 0.045, '#b5231d', { padre: gTarro }); etiqueta.position.set(0, -0.215, 0.22);
caja([0.5, 0.5, 0.3], [LX + 1.0, 1.75, 1.13], toon([0.35, 0.22, 0.12], 0.7)); // libros
for (let i = 0; i < 3; i++) caja([0.4, 0.3, 0.06], [LX + 1.0, 1.75, 1.31 + i * 0.065], FRASCOS[i + 1]);
en(null);

// ============================== personajes ==============================
const PIE = { manos: 'mano_clara', calzado: 'zapato' };
const K1 = personaje({ ropa: 'chaleco', sombrero: 'pelo_marron', ...PIE, escala: 0.52 });
const K2 = personaje({ ropa: 'chaleco_marron', sombrero: 'pelo_negro', ...PIE, escala: 0.55 });
const K3 = personaje({ ropa: 'vestido_delantal', sombrero: 'pelo_largo_rubio', ...PIE, escala: 0.55 });
const K4 = personaje({ ropa: 'vestido', sombrero: 'pelo_largo_rojo', ...PIE, escala: 0.46 });           // la más chica, tres años
const MA = personaje({ ropa: 'blusa_falda', sombrero: 'pelo_rodete_marron', ...PIE });
const PA = personaje({ ropa: 'chaleco', sombrero: 'boina', extras: ['bigote'], manos: 'mano', calzado: 'bota' });  // el albañil
const MB = personaje({ ropa: 'traje_marron', sombrero: 'bombin', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato_marron' });   // médico del barrio
const DR = personaje({ ropa: 'traje', sombrero: 'galera', extras: ['barba_bigote_gris', 'anteojos'], manos: 'mano_clara', calzado: 'zapato' }); // el médico de Londres
const N1 = personaje({ ropa: 'campesino', sombrero: 'gorra_gris', ...PIE, escala: 0.55 });
const N2 = personaje({ ropa: 'blusa_falda_marron', sombrero: 'panuelo_rojo', ...PIE, escala: 0.53 });
const V1 = personaje({ ropa: 'vestido_delantal', sombrero: 'pelo_rodete_gris', ...PIE });
const V2 = personaje({ ropa: 'chaleco_marron', sombrero: 'gorra_marron', extras: ['barba_bigote'], manos: 'mano', calzado: 'bota' });
const TODOS = [K1, K2, K3, K4, MA, PA, MB, DR, N1, N2, V1, V2];
const MALETIN = [[[-0.27, 1.02], [-0.42, 0.62], [-0.38, 0.22]], POSES.quieto[1]];
const SOSTIENE = [POSES.quieto[0], [[0.27, 1.02], [0.55, 0.9], [0.62, 1.3]]];
const maletin = caja([0.42, 0.14, 0.3], [0, 0, 0], toon([0.22, 0.12, 0.08], 0.7)); mundo.add(maletin);

// ---------- dónde anda el médico de Londres en la calle ----------
const DRX = CX + 1.6, DRY0 = 13, DRY1 = 3.4;
const andaY = (t, t0, t1, x, y0, y1) => { const u = lin(t, t0, t1), y = lerp(y0, y1, u), fase = Math.abs(y - y0) / 0.62;
  return u > 0 && u < 1 ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };
const drY = t => lerp(DRY0, DRY1, lin(t, c[5] - 0.6, c[6] + 0.1));

// ---------- cámara ----------
k.shots([
  // gancho: el cuarto verde, los cuatro tosiendo
  { t: 0, pos: [0.2, -1.6, 2.05], look: [-0.1, 4.4, 1.4], des: 0.45 },
  { t: 2.3, pos: [AX + 0.9, 1.3, 1.7], look: [AX + 0.1, KY, 1.35], glide: true, des: 0.6 },
  // los chicos del barrio, sanos
  { t: 2.5, pos: [CX - 1.4, -3.4, 2.1], look: [CX + 0.2, 6.5, 1.1], cut: true, des: 0.35 },
  { t: 3.7, pos: [CX - 0.4, 1.0, 1.6], look: [CX + 0.2, 6.5, 1.0], des: 0.5 },
  // el médico del barrio: difteria
  { t: c[1], pos: [-1.0, -1.6, 2.2], look: [-0.2, 4.0, 1.6], cut: true, des: 0.4 },
  { t: difT - 0.3, pos: [-0.9, 0.6, 2.05], look: [-0.6, 3.4, 1.9], des: 0.7 },
  // empeoran
  { t: c[2], pos: [BX - 0.6, 1.2, 1.75], look: [BX, KY, 1.35], des: 0.6 },
  { t: cuestaT - 0.2, pos: [AX + 0.4, 1.3, 1.75], look: [AX, KY, 1.35], des: 0.6 },
  // en seis semanas, mueren tres
  { t: c[3], pos: [0.9, -2.6, 2.3], look: [0.0, 4.5, 1.3], des: 0.35 },
  { t: muerenT - 0.1, pos: [0.4, -0.4, 2.1], look: [-0.4, 4.0, 1.4], des: 0.45 },
  // la más chica
  { t: c[4], pos: [BX + 0.9, 1.6, 1.55], look: [BX + 0.25, KY, 1.25], des: 0.7 },
  { t: empiezaT - 0.1, pos: [BX + 0.35, 2.6, 1.45], look: [BX + 0.25, KY, 1.3], des: 0.8 },
  // llega el médico de Londres
  { t: c[5], pos: [CX + 0.2, -4.6, 2.2], look: [DRX, 8.0, 1.7], cut: true, des: 0.35 },
  { t: respT - 0.2, pos: [CX + 1.0, 0.4, 2.1], look: [DRX, 6.0, 1.9], des: 0.5 },
  // si ningún vecino se enferma... tiene que estar adentro
  { t: c[6], pos: [CX + 0.3, -3.5, 2.0], look: [CX + 0.4, 5.0, 1.4], des: 0.35 },
  { t: loT - 0.2, pos: [CX - 0.3, -1.4, 2.1], look: [CX + 3.0, 3.4, 1.7], des: 0.4 },
  { t: adentroT, pos: [CX + 0.8, -0.2, 2.0], look: [PUERTA.x, PUERTA.y, 1.4], glide: true, des: 0.4 },
  // entra al cuarto
  { t: c[7], pos: [1.4, -3.2, 2.2], look: [-2.0, 2.5, 1.5], cut: true, des: 0.35 },
  { t: cuartoT + 0.2, pos: [0.4, -2.4, 2.2], look: [-0.9, 3.6, 1.5], glide: true, des: 0.35 },
  // las paredes verdes
  { t: c[8], pos: [-2.3, 1.6, 1.4], look: [-1.4, 5.5, 2.3], des: 1.2 },
  { t: modaT - 0.15, pos: [-0.6, 2.8, 2.2], look: [-0.3, 5.5, 2.4], glide: true, des: 1.2 },
  // arrancaban el papel y lo lamían
  { t: c[9], pos: [BX + 0.3, 1.6, 1.5], look: [BX + 0.5, 5.0, 1.25], des: 0.8 },
  { t: arrT + 0.4, pos: [BX + 0.1, 2.9, 1.4], look: [BX + 0.15, KY, 1.35], foco: 1.7, des: 1.3 },
  { t: lamT - 0.2, pos: [0.6, 0.6, 2.05], look: [0.9, 4.4, 1.6], des: 0.5 },
  // el laboratorio
  { t: c[10], pos: [LX - 0.6, -2.6, 2.1], look: [LX, 2.2, 1.35], cut: true, des: 0.4 },
  { t: analizaT - 0.25, pos: [FR.x - 0.1, 0.2, 1.4], look: [FR.x, FR.y, 1.3], foco: 1.3, des: 1.8 },
  { t: c[11], pos: [LX - 0.1, -0.6, 1.6], look: [LX - 0.3, 1.6, 1.15], des: 0.9 },
  { t: ARS - 0.15, pos: [LX - 0.7, -0.6, 1.5], look: [LX - 0.6, 1.6, 1.4], des: 0.9 },
  // el polvillo
  { t: c[12], pos: [1.4, 0.4, 1.9], look: [0.6, 4.6, 1.8], cut: true, des: 0.6 },
  { t: respiT - 0.2, pos: [BX + 0.15, 2.6, 1.5], look: [BX + 0.25, KY, 1.35], des: 0.9 },
  // una caja pintada con veneno: desde la esquina del techo
  { t: c[13], pos: [3.2, -1.4, 3.0], look: [-0.6, 4.2, 0.6], des: 0.35 },
  { t: venenoT - 0.2, pos: [2.6, 0.2, 2.9], look: [-0.4, 4.8, 0.9], glide: true, des: 0.4 },
  // cada noche, una dosis más
  { t: c[14], pos: [-0.4, 3.0, 1.2], look: [-0.1, 5.0, 0.95], foco: 2.0, des: 1.2 },
  { t: dosisT - 0.3, pos: [2.7, -0.2, 2.0], look: [BX, KY, 1.4], des: 0.5 },
  // 1862: el barrio se entera
  { t: c[15], pos: [CX + 0.95, -4.3, 2.2], look: [CX + 0.95, 3.0, 1.6], cut: true, des: 0.35 },
  { t: escT - 0.1, pos: [CX + 0.85, -3.2, 2.05], look: [CX + 0.85, 3.0, 1.75], des: 0.4 },
  // no era un contagio: era su pared
  { t: c[16], pos: [BX - 0.2, -0.2, 1.9], look: [BX + 0.3, 5.5, 1.3], cut: true, des: 0.5 },
  { t: paredT - 0.35, pos: [BX + 0.75, 3.4, 1.25], look: [BX + 0.9, 5.5, 1.15], foco: 2.1, des: 1.3 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('¿DIFTERIA?', difT, c[2] - 0.05, 84);
grande('ARSÉNICO', ARS, c[12] - 0.05, 88);
grande('Londres · 1862', c[15] + 0.1, c[16] - 0.05, 70);
tag({ text: 'Médico del barrio', en: () => MB.punto(0, 1.95), off: [170, -190], from: c[1] + 0.25, to: difT - 0.35 });
tag({ text: 'Ningún otro niño enfermo', en: [CX - 0.9, 6.2, 1.9], off: [0, -330], from: ningunT, to: c[1] - 0.1 });
tag({ text: '6 semanas', en: [-0.4, 4.0, 2.4], off: [0, -380], from: c[3] + 0.15, to: c[4] - 0.1 });
tag({ text: '3 años', en: () => K4.punto(0, 1.95), off: [-170, -200], from: chicaT, to: empiezaT - 0.1 });
tag({ text: 'Médico de Londres', en: () => DR.punto(0, 1.95), off: [190, -170], from: respT - 0.05, to: c[6] - 0.1 });
tag({ text: 'Sanos', en: () => N1.punto(0, 1.95), off: [-80, -230], from: vecinoT, to: loT - 0.25 });
tag({ text: 'Verde de Scheele', en: [-1.3, 5.45, 2.4], off: [60, -300], from: modaT - 0.05, to: c[9] - 0.1 });
tag({ text: 'Papel arrancado', en: [BX + 0.9, 5.45, 1.25], off: [-120, -280], from: c[9] + 0.15, to: arrT + 0.3 });
tag({ text: 'Papel del cuarto', en: () => papelLab.parent.localToWorld(papelLab.position.clone()), off: [-120, -300], from: pedazoT, to: analizaT - 0.3 });
tag({ text: 'Polvillo verde', en: [BX - 0.2, 4.0, 2.1], off: [-60, -320], from: polvT, to: respiT - 0.25 });

// ---------- sonidos ----------
for (const tt of [0.3, 1.0, 1.7, 9.0, 9.6, 10.3, 14.9, 15.6, 30.0, 39.9]) sfx(tt, 'puff', 0.3);
sfx(2.6, 'tap', 0.4); sfx(3.1, 'tap', 0.4); sfx(3.6, 'tap', 0.4);
sfx(difT, 'clang', 0.35); sfx(muerenT, 'thud', 0.45);
for (let tt = c[5] - 0.3; tt < c[6]; tt += 0.42) sfx(tt, 'step', 0.3);
sfx(adentroT, 'tap', 0.5); sfx(c[7] + 0.2, 'step', 0.4); sfx(c[7] + 0.6, 'step', 0.4);
sfx(arrT + 0.1, 'hiss', 0.35); sfx(lamT, 'puff', 0.35);
sfx(analizaT, 'hiss', 0.4); sfx(ARS - 0.03, 'riser_to', 0.8); sfx(ARS, 'boom', 0.6); sfx(ARS + 0.05, 'clang', 0.5);
sfx(c[13] + 0.1, 'riser', 0.4); sfx(dosisT, 'thud', 0.4); sfx(escT, 'roll', 0.35); sfx(paredT, 'thud', 0.5);
k.sacudir(ARS, 0.09, 0.6);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
const tose = (t, f) => mezclar(POSES.quieto, TAPA, 0.5 + 0.5 * Math.sin(t * 5 + f));
const enCama = (P, x, t, f, cara, brazos, extra = {}) => P.posar(vivo({ x, y: KY, alto: 0.54 + (extra.alto || 0), cara, brazos, inclina: extra.inclina || 0, ladeo: extra.ladeo || 0 }, t, f));

function cuarto(t, on) {
  gCuarto.visible = on;
  if (!on) { [llamaVela, ...tos].forEach(m => { m.visible = false; }); tiraMano.visible = false; return; }
  const gancho = t < c[5], dr = t >= c[7] && t < c[10], polvoOn = t >= c[12] && t < c[16], fin = t >= c[16];
  puertaG.rotation.z = t >= c[7] - 0.3 && t < c[8] ? -1.2 * back(lin(t, c[7] - 0.3, c[7] + 0.2)) : 0;
  llamaEn(llamaVela, t, -0.12, 5.0, 0.95, fin ? 0 : 0.13, 1);
  tiras.forEach((m, i) => { m.rotation.x = 0.12 * Math.sin(t * 1.5 + i); });
  // los chicos
  const vivos3 = t < c[3];
  if (vivos3) {
    const peor = t >= c[2] ? 1 : 0, sacude = peor ? 0.03 * Math.abs(Math.sin(t * 9)) : 0;
    enCama(K1, AX - 0.32, t, 0, 'triste', tose(t, 0), { alto: sacude, inclina: peor * 6 });
    enCama(K2, AX + 0.36, t, 1, peor ? 'triste' : 'neutro', peor ? tose(t, 2) : 'quieto', { alto: sacude });
    enCama(K3, BX - 0.33, t, 2, 'triste', tose(t, 4), { alto: sacude, inclina: peor * 5 });
  } else [K1, K2, K3].forEach(p => p.posar(oculto));
  // la más chica: siempre en la cama B (sana al principio, después tose; con la tira de papel en la mano)
  const k4x = vivos3 ? BX + 0.33 : BX + 0.1;
  let k4br = 'quieto', k4cara = t < c[4] ? 'neutro' : 'triste';
  if (t >= empiezaT - 0.2 && t < c[9]) k4br = tose(t, 1);
  const conTira = t >= c[9] && t < c[10];
  if (conTira) { const boca = prog(t, lamT - 0.5, lamT - 0.1); k4br = mezclar(mezclar(POSES.quieto, SOSTIENE, prog(t, c[9], c[9] + 0.4)), SOPLA, boca); k4cara = boca > 0.5 ? 'neutro' : 'normal'; }
  if (t >= c[12] && t < c[16]) { k4br = tose(t, 3); k4cara = 'triste'; }
  if (fin) K4.posar(oculto); else enCama(K4, k4x, t, 3, k4cara, k4br, { alto: t >= empiezaT ? 0.02 * Math.abs(Math.sin(t * 8)) : 0 });
  tiraMano.visible = conTira;
  if (conTira) { const h = manoMundo(K4, k4br); tiraMano.position.set(h.x, h.y - 0.03, h.z + 0.1); tiraMano.rotation.z = K4.raiz.rotation.z; }
  // la tos: nubecitas chicas que salen de la boca
  const tosen = (t < c[3] || (t >= empiezaT && t < c[5]) || (t >= c[12] && t < c[16])) ? (t < c[3] ? [K1, K3, K4] : [K4]) : [];
  tos.forEach((m, i) => { const P = tosen[i % Math.max(tosen.length, 1)], u = ((t * 0.9 + i * 0.37) % 1); if (!P || !P.raiz.visible) { m.visible = false; return; }
    const p = mundo.worldToLocal(P.punto(0, 1.45)); ver(m, true, p.x + 0.15 * u * (i % 2 ? 1 : -1), p.y - 0.15 - 0.2 * u, p.z + 0.12 * u, 0.06 + 0.12 * u, 0.06 + 0.12 * u, 0.55 * (1 - u)); });
  // la madre (gancho y luto) y el padre (luto)
  if (t < c[1]) MA.posar(oculto);
  else if (t < c[3]) MA.posar(oculto);
  else if (t < c[5]) MA.posar(vivo({ x: t < c[4] ? -0.55 : 0.2, y: t < c[4] ? 3.4 : 3.2, cara: 'triste', brazos: t < c[4] ? TAPA : mezclar(POSES.quieto, ACERCA, 0.6) }, t * 0.6, 4));
  else MA.posar(oculto);
  if (t >= c[3] && t < c[4]) PA.posar(vivo({ x: 0.45, y: 2.9, cara: 'triste', brazos: 'quieto', sinSombrero: true, inclina: -3 }, t * 0.5, 5));
  else if (t < c[15]) PA.posar(oculto);
  // el médico del barrio: difteria
  if (t >= c[1] && t < c[2]) { const dice = t > difT - 0.25;
    MB.posar(vivo({ x: -0.5, y: 3.0, cara: dice ? 'canchero' : 'serio', brazos: dice ? mezclar(POSES.jarras, POSES.abierto, 0.5 + 0.5 * Math.sin(t * 5)) : mezclar(POSES.jarras, SENALA_IZQ, prog(t, c[1] + 0.3, c[1] + 0.7)), alto: dice ? hop(t, difT - 0.2, 0.08, 0.3) : 0 }, t, 6));
  } else if (t < c[15]) MB.posar(oculto);
  // el médico de Londres en el cuarto
  if (dr) {
    const entra = andaY(t, c[7] - 0.1, c[7] + 1.4, 0, 0, 0), u = lin(t, c[7] - 0.1, c[7] + 1.6), x = lerp(-2.6, -0.6, u), y = lerp(1.0, 2.6, u);
    const andando = u > 0 && u < 1, fase = Math.hypot(x + 2.6, y - 1.0) / 0.62;
    const mira = t >= c[8] && t < c[9], sorpresa = t >= lamT - 0.3;
    DR.posar(vivo({ x, y, cara: sorpresa ? 'sorpresa' : mira ? 'serio' : 'serio', piernas: andando ? piernasCaminando(fase) : 'quieto',
      brazos: andando ? MALETIN : mira ? mezclar(MALETIN, POSES.senala, prog(t, verdeT - 0.2, verdeT + 0.2)) : sorpresa ? ARRIBA : MALETIN,
      alto: andando ? 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) : hop(t, lamT - 0.25, 0.12, 0.3) }, t, 7));
  } else if (t >= c[12] && t < c[14]) {
    DR.posar(vivo({ x: 0.3, y: 3.2, cara: 'serio', brazos: t >= c[14] ? mezclar(POSES.quieto, TAPA, 0.4) : 'quieto', inclina: -4 }, t, 7));
  } else if (t < c[5] || (t >= c[16])) DR.posar(oculto);
  // el polvillo
  const nivel = polvoOn ? prog(t, c[12] - 0.2, c[12] + 1.2) * (0.45 + 0.55 * prog(t, c[14], dosisT + 0.3)) : fin ? 0.5 : 0.12;
  const cuenta = Math.floor(NP * nivel);
  for (let i = 0; i < NP; i++) { const p = POL[i];
    pPos[i * 3] = p.x + 0.25 * Math.sin(t * 0.4 * p.v + p.f); pPos[i * 3 + 1] = i < cuenta ? p.y + 0.2 * Math.cos(t * 0.35 * p.v + p.f * 2) : -999; pPos[i * 3 + 2] = p.z + 0.18 * Math.sin(t * 0.6 * p.v + p.f * 3); }
  polvoGeo.attributes.position.needsUpdate = true; polvo.material.size = polvoOn ? 0.075 : 0.05;
  rayoLuz.material.opacity = polvoOn ? 0.13 * prog(t, c[12], c[12] + 0.8) : 0.05;
  if (!dr && !(t >= c[12] && t < c[16])) {} // (el médico ya quedó posado arriba)
}

function calle(t, on) {
  gCalle.visible = on;
  if (!on) { pelota.visible = papelCalle.visible = false; maletin.visible = false; return; }
  ropaColgada.forEach((m, i) => { m.rotation.y = 0.25 * Math.sin(t * 2.6 + i * 0.8); });
  const fin = t >= c[15];
  // los chicos del barrio juegan a la pelota
  const ida = (t * 0.9) % 2, u = ida < 1 ? ida : 2 - ida, xa = CX - 1.7, xb = CX - 0.1;
  if (!fin) {
    pelota.visible = true; pelota.position.set(lerp(xa + 0.3, xb - 0.3, u), 6.2, 0.14 + 1.3 * Math.abs(Math.sin(u * Math.PI)));
    N1.posar(vivo({ x: xa, y: 6.3, cara: 'feliz', brazos: u < 0.15 ? ARRIBA : 'abierto', alto: hop(t % 2.22, 0.0, 0.16, 0.35) }, t, 8));
    N2.posar(vivo({ x: xb, y: 6.1, cara: 'sonrisa', brazos: u > 0.85 ? ARRIBA : 'abierto', alto: hop((t + 1.1) % 2.22, 0.0, 0.16, 0.35) }, t, 9));
  } else {
    pelota.visible = false;
    N1.posar(oculto); N2.posar(oculto);
  }
  // el médico de Londres: llega, mira a los chicos, señala la puerta; en el final muestra el papel
  maletin.visible = false; papelCalle.visible = false;
  if (t >= c[5] - 0.6 && t < c[7]) {
    const y = drY(t), anda = t < c[6] + 0.1, fase = (DRY0 - y) / 0.62, senala = prog(t, loT - 0.3, loT + 0.1);
    const br = anda ? brazosCaminando(fase) : mezclar(MALETIN, POSES.senala, senala);
    DR.posar(vivo({ x: DRX, y, cara: t >= c[6] ? (senala > 0.5 ? 'serio' : 'neutro') : 'serio', piernas: anda ? piernasCaminando(fase) : 'quieto', brazos: br, alto: anda ? 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) : 0 }, t, 7));
    const h = manoMundo(DR, br).clone(); const izq = DR.cuerpo.localToWorld(V(br[0][2][0], -0.03, br[0][2][1])); mundo.worldToLocal(izq);
    maletin.visible = true; maletin.position.set(izq.x, izq.y - 0.05, izq.z - 0.12); maletin.rotation.z = DR.raiz.rotation.z;
  } else if (fin) {
    const br = mezclar(POSES.quieto, SOSTIENE, prog(t, c[15] + 0.1, c[15] + 0.5));
    DR.posar(vivo({ x: CX + 1.2, y: 2.4, cara: 'serio', brazos: br }, t, 7));
    const h = manoMundo(DR, br); papelCalle.visible = true; papelCalle.position.set(h.x, h.y - 0.05, h.z + 0.14); papelCalle.rotation.z = DR.raiz.rotation.z;
    MB.posar(vivo({ x: CX + 0.5, y: 3.0, cara: t > escT - 0.2 ? 'sorpresa' : 'serio', brazos: t > escT - 0.2 ? TAPA : 'jarras', alto: hop(t, escT - 0.2, 0.12, 0.3) }, t, 6));
    PA.posar(vivo({ x: CX + 2.1, y: 2.9, cara: 'triste', brazos: 'quieto', sinSombrero: true }, t * 0.5, 5));
    MA.posar(vivo({ x: CX + 2.8, y: 3.4, cara: 'triste', brazos: TAPA }, t * 0.5, 4));
    V1.posar(vivo({ x: CX - 0.2, y: 3.4, cara: 'sorpresa', brazos: t > escT ? ARRIBA : 'quieto', alto: hop(t, escT, 0.1, 0.3) }, t, 10));
    V2.posar(vivo({ x: CX - 0.9, y: 2.7, cara: 'enojado', brazos: 'jarras' }, t, 11));
  }
  if (!fin) [V1, V2].forEach(p => p.posar(oculto));
}

function lab(t, on) {
  gLab.visible = on;
  if (!on) { [llamaMech, ...burbujas.map(b => b.m)].forEach(m => { m.visible = false; }); papelLab.visible = false; return; }
  llamaEn(llamaMech, t, FR.x, FR.y, FR.z + 0.12, 0.16, 2);
  const hierve = t > analizaT - 0.1;
  burbujas.forEach((b, i) => { const u = (t * 1.3 + b.f) % 1; ver(b.m, hierve, FR.x + 0.05 * Math.sin(i * 2.3), FR.y - 0.02, FR.z + 0.32 + 0.2 * u, 0.03 + 0.02 * u, 0.03 + 0.02 * u, 0.9 * (1 - u)); });
  liquido.material.uniforms.uColor.value.setRGB(...(hierve ? [0.45, 0.95, 0.35] : [0.3, 0.75, 0.3]));
  const kt = popIn(t, ARS - 0.2, END + 9, 0.3); gTarro.visible = kt > 0.01; gTarro.scale.setScalar(Math.max(kt, 0.001));
  // el médico: sostiene el pedazo, lo echa al frasco, se asusta con el arsénico
  const echa = prog(t, pedazoT + 0.1, analizaT - 0.15), susto = t > ARS - 0.1;
  const br = susto ? ARRIBA : t < analizaT - 0.15 ? mezclar(SOSTIENE, ACERCA, echa) : mezclar(POSES.quieto, POSES.senala, prog(t, c[11], c[11] + 0.4));
  DR.posar(vivo({ x: LX - 0.1, y: 2.45, cara: susto ? 'sorpresa' : t > c[11] ? 'serio' : 'normal', brazos: br, alto: hop(t, ARS - 0.08, 0.14, 0.3) }, t, 7));
  papelLab.visible = t < analizaT - 0.1;
  if (papelLab.visible) { const h = manoMundo(DR, br); papelLab.position.set(lerp(h.x, FR.x, echa * echa) , lerp(h.y - 0.05, FR.y, echa), lerp(h.z + 0.14, FR.z + 0.62, echa)); papelLab.rotation.z = DR.raiz.rotation.z; }
}

k.run(t => {
  const x = camera.position.x;
  const enCuarto = Math.abs(x) < 30, enCalle = Math.abs(x - CX) < 30, enLab = Math.abs(x - LX) < 30;
  TODOS.forEach(p => p.posar(oculto));                       // cada cuadro arranca con todos escondidos: posa solo el decorado activo
  cuarto(t, enCuarto); calle(t, enCalle); lab(t, enLab);
  if (!enCuarto) [K1, K2, K3, K4].forEach(p => p.posar(oculto));
});
