// "Atendía 11 HORAS de pie… y la silla era para la clienta" (@lavozdelaburo, lote lvdl-2, orden 11).
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Decorados, uno al lado del otro en x:
//   TIENDA (0): gran tienda de telas con mostrador vitrina, la silla de la clienta, reloj; en 1935, el cartel de la ley.
//   CASA (60): la pieza de la vendedora, de noche: acostada con las piernas en alto.
//   CALLE (-60): la militante con el informe, la huelga de 1919 frente a la tienda, los marítimos y los reemplazos.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, back, popIn, hop, settle, vivo, camina, habla, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';

const k = await montar('silla');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(11), entre = (a, b) => a + (b - a) * azar();
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const CX = 60, SX = -60;

// ---------- tiempos ----------
const onceT = at('once'), sil1T = at('silla', c[0]);
const cliT = at('clienta', c[1]);
const jefeT = at('jefe', c[2]), sentT = at('sentada', c[2]), vendeT = at('vende', c[2] + 0.5);
const paraT = at('parada', c[3]), tacosT = at('tacos', c[3]), buenaT = at('buena', c[3]);
const hinT = at('hinchan', c[4]), sangT = at('sangre', c[4]);
const filaT = at('fila', c[5]), sonrT = at('sonriendo', c[5]);
const charT = at('charlar', c[6]), jefe7T = at('jefe', c[6]);
const acosT = at('acostada', c[7]), piernT = at('piernas', c[7]);
const milT = at('militante', c[8]), infT = at('informe', c[8]), jornT = at('jornadas', c[8]);
const calleT = at('calle', c[9]);
const ochoT = at('ocho', c[10]), mariT = at('maritimos', c[10]), mercT = at('mercaderia', c[10]);
const reempT = at('reemplazos', c[11]), pierdeT = at('pierde', c[11]);
const reclT = at('reclamo', c[12]), apagaT = at('apaga', c[12]);
const congT = at('congreso', c[13]), muebT = at('mueble', c[13]), sil14T = at('silla', muebT);
const respT = at('respaldo', c[14]), persT = at('persona', c[14]), usarT = at('usarlo', c[14]);
const trucoT = at('truco', c[15]), falteT = at('falte', c[15]), multaT = at('multa', c[15]);
const vigT = at('vigente', c[16]);
const cruzT = at('cruzo', c[17]), mostT = at('mostrador', c[17]), CRUZ0 = vigT + 0.15, SIENTA = CRUZ0 + 0.85;

// ---------- materiales, piezas y objetos ----------
const [tablas, piso, revoque, revoqueCasa, ladrillo, adoquin, vereda, muro] = await Promise.all([
  L.pbr('brown_planks_05', 0.4), L.pbr('brown_planks_05', 0.3, [1.2, 1.05, 0.88]), L.pbr('beige_wall_001', 0.25, [1.0, 0.9, 0.74]),
  L.pbr('beige_wall_001', 0.3, [0.78, 0.86, 0.95]), L.pbr('brick_wall_001', 0.3), L.pbr('cobblestone_01', 0.8),
  L.pbr('asphalt_02', 0.25, [1.05, 1.0, 0.95]), L.pbr('beige_wall_001', 0.25, [1.0, 0.82, 0.66])]);
const maderaOsc = toon([0.30, 0.16, 0.08], 0.62), maderaMed = toon([0.52, 0.32, 0.16], 0.65), maderaClara = toon([0.78, 0.56, 0.32], 0.7);
const sillaMat = toon([0.36, 0.17, 0.07], 0.6), asientoMat = toon([0.86, 0.72, 0.42], 0.7);
const marco = liso([0.10, 0.08, 0.06], 0.5), vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.55, 0.70, 0.90], 0.18), metal = liso([0.55, 0.50, 0.38], 0.3);
const cristal = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(0.75, 0.88, 0.95), roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false });
const papel = toon([0.97, 0.95, 0.88], 0.85), telaBlanca = toon([0.96, 0.94, 0.90], 0.8);
await Promise.all([L.cargarPiezas(), L.cargarObjetos(['Barrel_01', 'wooden_crate_01', 'old_military_crate', 'hand_truck', 'modular_electricity_poles', 'industrial_wall_lamp', 'wooden_bucket_01'])]);

const { bolaTex, aroTex, chispaTex, figura, ver, manoMundo } = efectos(L);
const { ventana, arbol, HOJA, copas } = decorado(L, { marco, vidrio, repisa: ladrillo });

/** Silla de Viena: asiento de esterilla, patas torneadas y respaldo de aro. Devuelve el grupo (origen en el piso, centro del asiento). */
function silla(padre) {
  const g = new THREE.Group(); padre.add(g);
  cil(0.25, 0.06, [0, 0, 0.53], sillaMat, 28, g); cil(0.215, 0.02, [0, 0, 0.565], asientoMat, 28, g);
  for (const [dx, dy] of [[-0.18, -0.17], [0.18, -0.17], [-0.17, 0.17], [0.17, 0.17]]) cil(0.024, 0.53, [dx, dy, 0.265], sillaMat, 10, g);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 24), sillaMat); aro.position.set(0, 0.0, 0.17); g.add(aro); aro.rotation.x = 0;   // aro entre las patas
  aro.scale.set(1.5, 1.5, 1);
  for (const s of [-1, 1]) cil(0.024, 0.62, [s * 0.19, 0.2, 0.84], sillaMat, 10, g);
  const arco = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.026, 8, 28, Math.PI), sillaMat); arco.rotation.x = Math.PI / 2; arco.position.set(0, 0.2, 1.14); g.add(arco);
  const arco2 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 24, Math.PI), sillaMat); arco2.rotation.x = Math.PI / 2; arco2.position.set(0, 0.2, 0.98); g.add(arco2);
  for (const s of [-1, 1]) cil(0.016, 0.2, [s * 0.12, 0.2, 0.88], sillaMat, 8, g);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}

// ============================== TIENDA ==============================
const gTienda = en(new THREE.Group()); mundo.add(gTienda);
caja([18, 16, 0.2], [0, 3, -0.1], piso);
const pared = (x0, x1, z0, z1) => caja([x1 - x0, 0.5, z1 - z0], [(x0 + x1) / 2, 7.5, (z0 + z1) / 2], revoque);
pared(-9, 9, 0, 3.6); pared(-9, 9, 5.4, 6.4); for (const [x0, x1] of [[-9, -5.6], [-3.4, 2.4], [4.6, 9]]) pared(x0, x1, 3.6, 5.4);
for (const cx of [-4.5, 3.5]) { caja([0.09, 0.2, 1.8], [cx, 7.3, 4.5], marco); caja([2.2, 0.2, 0.09], [cx, 7.3, 4.5], marco); caja([2.4, 0.5, 0.12], [cx, 7.25, 3.6], maderaOsc); }
caja([0.5, 16, 6.4], [-9, 3, 3.2], revoque); caja([0.5, 16, 6.4], [9, 3, 3.2], revoque);
caja([18.5, 16, 0.3], [0, 3, 6.5], tablas);
for (const y of [0, 3, 6]) caja([18, 0.3, 0.4], [0, y, 6.2], maderaOsc);
caja([18, 0.12, 0.35], [0, 7.22, 0.17], maderaOsc);                                         // zócalo
// estantería de telas a lo largo de la pared del fondo
caja([13, 0.7, 3.3], [0, 6.85, 1.65], maderaOsc); caja([13.3, 0.9, 0.12], [0, 6.75, 3.36], maderaMed);
for (const z of [0.35, 1.15, 1.95, 2.75]) caja([12.8, 0.75, 0.06], [0, 6.55, z], maderaMed);
for (let i = 0; i <= 8; i++) caja([0.08, 0.78, 3.2], [-6.4 + i * 1.6, 6.5, 1.65], maderaMed);
const COLTELA = [[0.75, 0.15, 0.15], [0.15, 0.35, 0.70], [0.92, 0.80, 0.55], [0.25, 0.50, 0.30], [0.85, 0.55, 0.65], [0.95, 0.93, 0.88], [0.45, 0.25, 0.45], [0.90, 0.60, 0.20]].map(x => toon(x, 0.7));
for (const z of [0.38, 1.18, 1.98, 2.78]) for (let i = 0; i < 40; i++) {
  const x = -6.2 + i * 0.32 + entre(-0.02, 0.02); if (Math.abs(((x + 6.4) % 1.6)) < 0.16) continue;
  const n = 2 + Math.floor(azar() * 3); for (let j = 0; j < n; j++) caja([0.26, 0.6, 0.12], [x + entre(-0.02, 0.02), 6.45, z + 0.07 + j * 0.13], COLTELA[Math.floor(azar() * COLTELA.length)]);
}
const cartelSec = texto('SECCIÓN TELAS', 0.24, '#f3e2b8'); cartelSec.position.set(-3.2, 6.28, 3.36);
caja([3.6, 0.05, 0.5], [-3.2, 6.32, 3.36], maderaOsc);
// el reloj de pared
const RELOJ = V3(0.4, 7.18, 4.45);
const esfera = cil(0.56, 0.08, [RELOJ.x, RELOJ.y + 0.04, RELOJ.z], maderaOsc, 36); esfera.rotation.x = Math.PI / 2;
const cara = cil(0.48, 0.04, [RELOJ.x, RELOJ.y - 0.02, RELOJ.z], papel, 36); cara.rotation.x = Math.PI / 2;
for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; caja([0.04, 0.02, i % 3 ? 0.07 : 0.12], [RELOJ.x + 0.4 * Math.sin(a), RELOJ.y - 0.05, RELOJ.z + 0.4 * Math.cos(a)], plano([0.08, 0.06, 0.05]), [0, a, 0]); }
const manecilla = (largo, ancho) => { const g = new THREE.Group(); g.position.set(RELOJ.x, RELOJ.y - 0.07, RELOJ.z); gTienda.add(g); caja([ancho, 0.015, largo], [0, 0, largo / 2 - 0.04], plano([0.06, 0.05, 0.05]), [0, 0, 0], g); return g; };
const horaria = manecilla(0.26, 0.05), minutera = manecilla(0.38, 0.032);
// lámparas colgantes
for (const x of [-4.5, 0.4, 4.5]) { cable([x, 3.2, 6.3], [x, 3.2, 4.6], 0); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), liso([1, 0.9, 0.7], 0.4, [1, 0.85, 0.6], 1.2)); b.position.set(x, 3.2, 4.45); gTienda.add(b);
  const pant = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.32, 24, 1, true).rotateX(-Math.PI / 2), toon([0.20, 0.42, 0.30], 0.6)); pant.material.side = THREE.DoubleSide; pant.position.set(x, 3.2, 4.68); gTienda.add(pant); }
// la columna (en 1935 lleva pegada la ley)
caja([0.7, 0.7, 6.3], [-5.2, 4.6, 3.15], revoque); caja([0.9, 0.9, 0.3], [-5.2, 4.6, 0.15], maderaOsc); caja([0.9, 0.9, 0.25], [-5.2, 4.6, 6.2], maderaOsc);
// el mostrador vitrina
const MO = { x: -0.6, y: 3.0, l: 6.4 };
caja([MO.l, 0.78, 0.36], [MO.x, MO.y, 0.18], maderaMed); caja([MO.l + 0.1, 0.86, 0.06], [MO.x, MO.y, 0.99], maderaClara);
caja([MO.l - 0.1, 0.7, 0.6], [MO.x, MO.y, 0.66], cristal);
for (const dx of [-MO.l / 2 + 0.04, -1.1, 1.1, MO.l / 2 - 0.04]) for (const dy of [-0.37, 0.37]) caja([0.05, 0.05, 0.6], [MO.x + dx, MO.y + dy, 0.66], maderaOsc);
caja([MO.l, 0.05, 0.05], [MO.x, MO.y - 0.37, 0.38], maderaOsc);
for (const [x, col] of [[-3.5, 4], [-3.1, 1], [2.25, 0], [2.0, 6]]) caja([0.3, 0.4, 0.14], [x, MO.y, 0.44], COLTELA[col]);   // cajitas de guantes en la vitrina
// la caja registradora y un rollo de tela abierto sobre el mostrador
caja([0.6, 0.5, 0.35], [-3.3, MO.y + 0.05, 1.2], metal); caja([0.5, 0.3, 0.2], [-3.3, MO.y + 0.1, 1.45], metal, [rad(-20), 0, 0]);
const rolloMostrador = cil(0.12, 0.9, [-1.5, MO.y, 1.14], COLTELA[1], 16); rolloMostrador.rotation.y = Math.PI / 2;
caja([1.4, 0.6, 0.012], [-0.95, MO.y - 0.05, 1.025], COLTELA[1]);
// la silla de la clienta (la protagonista) y las sillas nuevas de 1935
const S0 = V3(0.5, 2.05, 0), SFIN = V3(3.15, 3.95, 0), VX35 = 3.15;
const sillaCli = silla(gTienda); sillaCli.position.copy(S0);
const sillasNuevas = [[-2.4, 4.05], [-1.0, 4.05], [1.9, 4.05]].map(([x, y]) => { const s = silla(gTienda); s.position.set(x, y, 0); s.visible = false; return s; });
// la ley pegada en la columna (1935)
const gLey = new THREE.Group(); gTienda.add(gLey); gLey.position.set(-5.2, 4.24, 2.0);
caja([1.0, 0.02, 1.35], [0, 0, 0], papel, [0, 0, 0], gLey); caja([1.08, 0.015, 1.43], [0, 0.01, 0], maderaOsc, [0, 0, 0], gLey);
for (const [t, h, z, col] of [['LEY 12.205', 0.13, 0.45, '#1d2a52'], ['ASIENTOS', 0.09, 0.2, '#3a2a1a'], ['CON RESPALDO', 0.09, 0.05, '#3a2a1a'], ['PARA TODO', 0.07, -0.15, '#3a2a1a'], ['EL PERSONAL', 0.07, -0.28, '#3a2a1a']]) {
  const m = texto(t, h, col, { padre: gLey }); m.position.set(0, -0.02, z); }
gLey.visible = false;
// el billete de la multa y el acta del inspector
const billete = new THREE.Group(); gTienda.add(billete); caja([0.32, 0.01, 0.16], [0, 0, 0], toon([0.45, 0.70, 0.45], 0.8), [0, 0, 0], billete);
const acta = new THREE.Group(); gTienda.add(acta); caja([0.42, 0.012, 0.56], [0, 0, 0], papel, [0, 0, 0], acta);
texto('MULTA', 0.09, '#b5231d', { padre: acta }).position.set(0, -0.012, 0.16); texto('$20 a $50', 0.06, '#222', { padre: acta }).position.set(0, -0.012, 0.0); texto('POR SILLA', 0.05, '#222', { padre: acta }).position.set(0, -0.012, -0.12);
// las piernas hinchadas: aros que laten
const aroPierna = [figura(bolaTex, [1.5, 0.25, 0.2], gTienda), figura(bolaTex, [1.5, 0.25, 0.2], gTienda)];

// ============================== CASA: la pieza, de noche ==============================
const gCasa = en(new THREE.Group()); mundo.add(gCasa);
caja([10, 8, 0.2], [CX, 1, -0.1], piso);
caja([4, 0.4, 4.2], [CX - 3.2, 3.5, 2.1], revoqueCasa); caja([4, 0.4, 4.2], [CX + 3.6, 3.5, 2.1], revoqueCasa); caja([3.2, 0.4, 1.3], [CX + 0.0, 3.5, 0.65], revoqueCasa); caja([3.2, 0.4, 1.4], [CX + 0.0, 3.5, 3.5], revoqueCasa);
caja([3.0, 0.1, 1.5], [CX, 3.62, 2.0], liso([0.02, 0.03, 0.10], 0.2, [0.06, 0.10, 0.30], 0.6));          // la noche por la ventana
caja([0.08, 0.2, 1.6], [CX, 3.3, 2.0], marco); caja([3.1, 0.2, 0.08], [CX, 3.3, 2.0], marco); caja([3.4, 0.5, 0.1], [CX, 3.25, 1.25], maderaOsc);
const luna = figura(bolaTex, [1.6, 1.5, 1.1], gCasa); ver(luna, true, CX + 0.8, 3.7, 2.4, 0.42);
caja([0.4, 8, 4.2], [CX - 4.8, 1, 2.1], revoqueCasa); caja([0.4, 8, 4.2], [CX + 4.8, 1, 2.1], revoqueCasa); caja([10, 8, 0.3], [CX, 1, 4.3], tablas);
const CAMA = V3(CX + 0.5, 1.6, 0);
caja([3.0, 1.3, 0.35], [CAMA.x, CAMA.y, 0.3], maderaMed); caja([2.9, 1.25, 0.18], [CAMA.x, CAMA.y, 0.56], telaBlanca);
caja([2.2, 1.3, 0.06], [CAMA.x - 0.35, CAMA.y, 0.67], toon([0.55, 0.20, 0.22], 0.65));                 // la frazada
caja([0.12, 1.3, 1.3], [CAMA.x + 1.52, CAMA.y, 0.65], maderaOsc); caja([0.12, 1.3, 0.7], [CAMA.x - 1.52, CAMA.y, 0.35], maderaOsc);
const almohada = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), telaBlanca); almohada.scale.set(0.32, 0.45, 0.12); almohada.position.set(CAMA.x + 1.1, CAMA.y - 0.05, 0.72); gCasa.add(almohada);
caja([0.6, 0.5, 0.7], [CX + 2.6, 1.9, 0.35], maderaOsc); cil(0.08, 0.35, [CX + 2.6, 1.9, 0.88], metal);
const lampara = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), liso([1, 0.9, 0.6], 0.4, [1, 0.8, 0.45], 1.6)); lampara.position.set(CX + 2.6, 1.9, 1.15); gCasa.add(lampara);
const halo = figura(bolaTex, [1.2, 0.85, 0.45], gCasa); ver(halo, true, CX + 2.6, 1.85, 1.15, 1.2, 1.2, 0.35);
const zapatosCasa = [-0.12, 0.12].map(dx => caja([0.12, 0.26, 0.08], [CX - 1.6 + dx, 1.0, 0.04], toon([0.35, 0.18, 0.08], 0.6)));
traer('wooden_bucket_01', [CX - 3.5, 2.4, 0], 0.3);

// ============================== CALLE (1913-1919): frente de la gran tienda ==============================
const gCalle = en(new THREE.Group()); mundo.add(gCalle);
caja([40, 30, 0.2], [SX, 4, -0.1], adoquin); caja([40, 3.0, 0.24], [SX, 6.9, 0.05], vereda);
caja([22, 2, 9.5], [SX, 9.4, 4.75], muro); caja([22.4, 2.3, 0.6], [SX, 9.3, 9.6], ladrillo); caja([22.2, 2.1, 0.3], [SX, 9.3, 3.4], ladrillo);
for (const dx of [-8, -4, 4, 8]) { caja([2.6, 0.2, 2.4], [SX + dx, 8.32, 1.6], vidrio); caja([2.8, 0.25, 0.12], [SX + dx, 8.3, 2.86], marco); caja([2.8, 0.25, 0.12], [SX + dx, 8.3, 0.36], marco);
  for (const j of [0, 1, 2]) { const r = cil(0.1, 0.5, [SX + dx - 0.7 + j * 0.7, 8.1, 0.75], COLTELA[(j + dx + 8) % 8], 12); r.rotation.x = Math.PI / 2; } }
for (let i = 0; i < 7; i++) for (const z of [5.2, 7.6]) ventana(SX - 9 + i * 3, 8.35, z, 1.3, 1.8, 1), 0;
const PUERTA = V3(SX, 8.3, 0);
caja([2.4, 0.3, 3.0], [SX, 8.35, 1.5], liso([0.08, 0.05, 0.03], 0.6)); caja([2.8, 0.35, 0.25], [SX, 8.3, 3.1], maderaOsc);
caja([9, 0.15, 1.1], [SX, 8.22, 4.25], liso([0.10, 0.12, 0.20], 0.5)); const letrero = texto('GRAN TIENDA', 0.6, '#f3d27a', { padre: gCalle }); letrero.position.set(SX, 8.12, 4.25);
caja([14, 6, 7], [SX - 18, 10, 3.5], revoque); caja([14, 6, 6], [SX + 18, 10, 3], revoqueCasa);
for (const x of [SX - 11, SX + 11]) traer('modular_electricity_poles', [x, 6.3, 0.1], rad(90));
for (const x of [SX - 12, SX + 12]) arbol(x, 6.6, 6, [HOJA[3], HOJA[2], HOJA[3]], gCalle);
// el informe de la militante
const informe = new THREE.Group(); gCalle.add(informe); caja([1.0, 0.012, 0.56], [0, 0, 0], papel, [0, 0, 0], informe);
for (const [t, h, z, col] of [['INFORME', 0.06, 0.16, '#555'], ['9 A 11 HORAS', 0.07, 0.03, '#b5231d'], ['DE PIE', 0.07, -0.12, '#b5231d']]) texto(t, h, col, { padre: informe }).position.set(0, -0.012, z);
// la bandera de la huelga
const bandera = new THREE.Group(); gCalle.add(bandera);
caja([2.0, 0.03, 0.62], [0, 0, 0], telaBlanca, [0, 0, 0], bandera); texto('8 HORAS', 0.27, '#1d2a52', { padre: bandera }).position.set(0, -0.02, 0);
const palos = [0, 1].map(() => cil(0.025, 2.4, [0, 0, 0], maderaMed, 8, gCalle));
// la mercadería que los marítimos no descargan
const MER = V3(SX + 6.5, 4.2, 0);
traer('hand_truck', [MER.x - 1.2, MER.y + 0.3, 0.1], 0.4); traer('old_military_crate', [MER.x, MER.y + 0.6, 0.1], 0.1); traer('wooden_crate_01', [MER.x + 0.9, MER.y + 0.5, 0.1], 0.3);
traer('wooden_crate_01', [MER.x + 0.85, MER.y + 0.5, 0.95], 0.6, 0.85); traer('Barrel_01', [MER.x - 0.6, MER.y + 1.4, 0.1], 0.2);
caja([0.95, 0.02, 0.22], [MER.x, MER.y + 0.05, 0.5], papel); texto('MERCADERÍA', 0.09, '#5a3a1a').position.set(MER.x, MER.y + 0.03, 0.5);
en(null);

// ============================== personajes ==============================
const pj = o => personaje({ manos: 'mano_clara', calzado: 'zapato', ...o });
const VEN = pj({ ropa: 'blusa_falda', sombrero: 'pelo_rodete_marron' });                         // la vendedora
const COM = pj({ ropa: 'blusa_falda', sombrero: 'pelo_largo_negro' });                            // la compañera
const CLI = pj({ ropa: 'vestido_verde', sombrero: 'pelo_largo_rubio' });                          // la clienta
const F1 = pj({ ropa: 'vestido', sombrero: 'pelo_rodete_gris' }), F2 = pj({ ropa: 'traje_marron', sombrero: 'bombin', extras: ['bigote'] });
const JEF = pj({ ropa: 'traje', sombrero: 'pelo_negro', extras: ['bigote'] });                    // jefe de sección
const PAT = pj({ ropa: 'traje', sombrero: 'galera', extras: ['barba_bigote_gris'] });             // el patrón
const INS = pj({ ropa: 'traje_marron', sombrero: 'fedora_gris', extras: ['anteojos', 'bigote'] }); // inspector
const MIL = pj({ ropa: 'blusa_falda_marron', sombrero: 'panuelo_azul' });                         // la militante
const C1 = pj({ ropa: 'chaleco', sombrero: 'boina', extras: ['bigote'], manos: 'mano', calzado: 'bota' });
const C2 = pj({ ropa: 'chaleco_marron', sombrero: 'pelo_marron', manos: 'mano', calzado: 'bota' });
const M1 = pj({ ropa: 'mameluco', sombrero: 'gorra_azul', manos: 'mano', calzado: 'bota' }), M2 = pj({ ropa: 'azul', sombrero: 'gorra_marron', extras: ['barba_bigote_negra'], manos: 'mano', calzado: 'bota' });
const R1 = pj({ ropa: 'gris', sombrero: 'gorra_gris', manos: 'mano', calzado: 'bota' }), R2 = pj({ ropa: 'gris', sombrero: 'gorra_gris', extras: ['bigote'], manos: 'mano', calzado: 'bota' });
const TODOS = [VEN, COM, CLI, F1, F2, JEF, PAT, INS, MIL, C1, C2, M1, M2, R1, R2];

// sentada (de frente): muslos que vienen a cámara y la cadera a la altura del asiento
const SENTADA = [-1, 1].map(s => [[s * 0.14, 1.02], [s * 0.19, 0.9], [s * 0.18, 0.45]]);
const BAJA = -0.27;
const INSPOSE = [SENALA_IZQ[0], POSES.saludo[1]];
const ACERCA_DOS = [[[-0.27, 1.02], [-0.5, 0.8], [-0.3, 0.62]], [[0.27, 1.02], [0.5, 0.8], [0.3, 0.62]]];
const ESTIRADA = [-1, 1].map(s => [[s * 0.1, 1.02], [s * 0.12, 0.6], [s * 0.1, 0.18]]);
// acostada: el cuerpo gira 90° y las piernas apuntan para arriba
const PIERNAS_ARRIBA = [-1, 1].map(s => [[s * 0.1, 1.02], [-0.42, 1.0 + s * 0.08], [-0.86, 1.0 + s * 0.1]]);

// ---------- cámara ----------
const T35 = c[13];
k.shots([
  // 1: la vendedora parada y la silla vacía adelante
  { t: 0, pos: [1.6, -2.4, 2.15], look: [0.5, 3.2, 1.45], des: 0.4 },
  { t: onceT + 0.1, pos: [0.9, -0.9, 1.95], look: [0.45, 3.4, 1.35], des: 0.5 },
  { t: sil1T - 0.15, pos: [-0.85, 0.95, 0.9], look: [0.5, 2.1, 0.66], foco: 1.75, des: 1.3 },
  // 2: llega la clienta y se sienta
  { t: c[1], pos: [-1.5, -2.6, 2.2], look: [0.2, 2.6, 1.3], des: 0.4 },
  { t: cliT, pos: [0.4, -0.6, 1.9], look: [0.5, 2.6, 1.25], des: 0.5 },
  // 3: el jefe de sección
  { t: c[2] - 0.05, pos: [2.2, 0.9, 2.2], look: [0.95, 4.4, 1.75], des: 0.5 },
  { t: sentT - 0.1, pos: [1.9, 1.7, 2.1], look: [1.0, 4.4, 1.8], des: 0.6 },
  // 4: parada, sobre tacos, buena presencia
  { t: c[3], pos: [3.6, -1.6, 2.0], look: [2.7, 4.0, 1.35], des: 0.4 },
  { t: tacosT - 0.1, pos: [3.1, 1.9, 0.75], look: [3.0, 4.0, 0.4], foco: 2.1, des: 1.2 },
  { t: buenaT - 0.05, pos: [3.2, 0.2, 2.0], look: [3.0, 4.0, 1.55], des: 0.6 },
  // 5: las piernas hinchadas, el reloj que vuela
  { t: c[4], pos: [3.4, 0.4, 1.25], look: [3.05, 4.0, 0.85], foco: 3.6, des: 0.8 },
  { t: sangT - 0.15, pos: [1.6, 2.6, 2.6], look: [0.4, 7.2, 4.3], foco: 4.8, des: 0.8 },
  // 6: la fila del banco
  { t: c[5], pos: [-4.6, -3.0, 2.25], look: [-1.2, 2.6, 1.4], des: 0.35 },
  { t: sonrT - 0.25, pos: [2.6, 1.9, 2.05], look: [0.45, 3.9, 1.75], des: 0.5 },
  // 7: no puede charlar
  { t: c[6], pos: [-1.0, -2.2, 2.2], look: [-1.0, 3.9, 1.6], des: 0.4 },
  { t: jefe7T - 0.1, pos: [-0.9, -0.9, 2.2], look: [-0.9, 4.4, 1.75], des: 0.45 },
  // 8: CASA, acostada con las piernas en alto
  { t: c[7], pos: [CX + 1.2, -3.6, 2.1], look: [CX + 0.5, 1.6, 1.1], cut: true, des: 0.4 },
  { t: piernT - 0.2, pos: [CX + 1.3, -2.5, 1.85], look: [CX + 1.0, 1.1, 1.3], des: 0.5 },
  // 9: CALLE, la militante y el informe
  { t: c[8], pos: [SX - 7.4, -2.2, 2.2], look: [SX - 6.4, 2.6, 1.7], cut: true, des: 0.4 },
  { t: jornT - 0.2, pos: [SX - 6.45, -0.3, 1.7], look: [SX - 6.45, 2.4, 1.55], foco: 2.6, des: 0.9 },
  // 10: la huelga frente a la tienda
  { t: c[9], pos: [SX - 6.0, -6.5, 2.4], look: [SX - 4.0, 4.0, 2.6], des: 0.3 },
  { t: calleT, pos: [SX - 2.6, -3.6, 2.2], look: [SX - 1.9, 2.8, 2.0], des: 0.35 },
  // 11: ocho horas; los marítimos no descargan
  { t: c[10], pos: [SX - 1.6, -3.0, 2.5], look: [SX - 1.6, 3.2, 2.3], des: 0.4 },
  { t: mariT - 0.2, pos: [SX + 6.9, -2.2, 2.1], look: [SX + 6.9, 4.0, 1.35], des: 0.4 },
  // 12: los reemplazos entran
  { t: c[11], pos: [SX + 0.6, -4.4, 2.2], look: [SX + 0.6, 5.0, 1.7], des: 0.35 },
  { t: pierdeT - 0.2, pos: [SX - 1.8, -1.6, 2.05], look: [SX - 1.9, 3.0, 1.8], des: 0.45 },
  // 13: el reclamo no se apaga
  { t: c[12], pos: [SX - 2.0, -1.9, 1.95], look: [SX - 2.0, 3.0, 2.3], des: 0.45 },
  // 14: 1935, la ley con nombre de mueble
  { t: c[13], pos: [-2.6, -2.2, 2.2], look: [-4.4, 4.2, 2.0], cut: true, des: 0.4 },
  { t: muebT - 0.1, pos: [-4.7, 2.0, 2.15], look: [-5.2, 4.2, 2.05], foco: 2.3, des: 0.8 },
  // 15: un asiento por persona
  { t: c[14], pos: [-0.6, -2.8, 2.3], look: [-0.6, 4.0, 1.2], des: 0.35 },
  { t: persT - 0.1, pos: [-1.7, 1.2, 2.9], look: [-1.7, 4.3, 0.7], des: 0.6 },
  // 16: la multa
  { t: c[15], pos: [-2.6, -1.8, 2.15], look: [-2.1, 1.7, 1.7], des: 0.5 },
  { t: multaT - 0.15, pos: [-2.2, -0.4, 1.85], look: [-2.05, 1.7, 1.55], foco: 2.1, des: 0.8 },
  // 17: ley 12.205, vigente
  { t: c[16], pos: [-4.4, 1.3, 2.05], look: [-5.2, 4.2, 2.0], des: 0.7 },
  // 18: la silla cruza el mostrador
  { t: vigT - 0.05, pos: [1.6, -2.0, 2.0], look: [1.8, 3.2, 1.15], des: 0.4 },
  { t: SIENTA - 0.1, pos: [2.7, 0.0, 1.75], look: [3.05, 3.95, 1.0], des: 0.55 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('¡HASTA 11 HORAS DE PIE!', 2.5, cliT - 0.2, 66);
grande('Buenos Aires · 1919', c[9] + 0.1, ochoT - 0.2, 66);
grande('Ley 12.205 · 1935', c[16] + 0.05, vigT - 0.1, 70);
tag({ text: 'Para la clienta', en: [S0.x, S0.y, 1.2], off: [-170, -260], from: cliT - 0.1, to: c[2] - 0.15 });
tag({ text: 'Jefe de sección', en: () => JEF.punto(0, 1.95), off: [-160, -170], from: jefeT, to: vendeT + 0.2 });
tag({ text: 'Buena presencia', en: () => VEN.punto(0, 1.95), off: [-170, -160], from: buenaT - 0.1, to: c[4] - 0.1 });
tag({ text: 'Piernas hinchadas', en: [3.05, 3.9, 0.5], off: [-120, -330], from: hinT, to: sangT - 0.2 });
tag({ text: 'Marítimos', en: () => M1.punto(0, 1.95), off: [140, -170], from: mariT + 0.1, to: c[11] - 0.1 });
tag({ text: 'Reemplazos', en: () => R1.punto(0, 1.95), off: [-140, -170], from: reempT, to: pierdeT + 0.1 });
tag({ text: 'Uno por persona', en: [-1.0, 4.25, 1.15], off: [0, -300], from: persT - 0.05, to: c[15] - 0.1 });
tag({ text: 'Inspector', en: () => INS.punto(0, 1.95), off: [150, -160], from: trucoT, to: falteT });

// ---------- sonidos ----------
sfx(sil1T, 'tap', 0.4); sfx(cliT + 0.4, 'thud', 0.35);
sfx(sentT - 0.03, 'riser_to', 0.5); sfx(sentT, 'clang', 0.3);
sfx(hinT, 'puff', 0.35); sfx(sangT, 'roll', 0.3);
sfx(jefe7T, 'tap', 0.45); sfx(acosT, 'thud', 0.35);
sfx(jornT - 0.03, 'riser_to', 0.6); sfx(jornT, 'boom', 0.45);
sfx(mercT, 'thud', 0.4); sfx(pierdeT - 0.03, 'riser_to', 0.6); sfx(pierdeT, 'boom', 0.55);
sfx(sil14T, 'pop', 0.45); sfx(respT, 'tap', 0.35); sfx(persT, 'pop', 0.4);
sfx(multaT - 0.03, 'riser_to', 0.6); sfx(multaT, 'clang', 0.45);
sfx(CRUZ0, 'whoosh', 0.45); sfx(CRUZ0 + 0.8, 'thud', 0.5); sfx(SIENTA + 0.25, 'boom', 0.4);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
function posarVen(p, acostada = false) { VEN.posar(p); VEN.raiz.rotation.y = acostada ? rad(90) : 0; }

function tienda(t, on) {
  gTienda.visible = on;
  if (!on) { aroPierna.forEach(m => { m.visible = false; }); return; }
  const ley = t >= T35;
  // el reloj: en 1-7 corre rápido en la fila y en la tarde; en 1935 marcha normal
  const vuela = t > c[4] - 0.3 && t < c[7] ? (t - (c[4] - 0.3)) * 5.5 : 0;
  minutera.rotation.y = t * 0.6 + vuela * 6; horaria.rotation.y = 1.9 + t * 0.05 + vuela * 0.5;
  gLey.visible = ley && t > muebT - 0.2; if (gLey.visible) { const s = back(lin(t, muebT - 0.2, muebT + 0.15)); gLey.scale.set(s, 1, s); }
  sillasNuevas.forEach((s, i) => { const kk = ley ? popIn(t, persT - 0.25 + i * 0.12, END + 9, 0.3) : 0; s.visible = kk > 0.01; s.scale.setScalar(Math.max(kk, 0.001)); });
  // la silla de la clienta; al final cruza el mostrador
  if (t < CRUZ0) { sillaCli.position.copy(S0); sillaCli.rotation.set(0, 0, 0); }
  else { const u = clamp01((t - CRUZ0) / 0.8), e = u * u * (3 - 2 * u); sillaCli.position.set(lerp(S0.x, SFIN.x, e), lerp(S0.y, SFIN.y, e), 1.45 * Math.sin(Math.PI * e));
    sillaCli.rotation.set(0, 0.25 * Math.sin(Math.PI * e), 2 * Math.PI * e); }
  // personajes
  if (!ley) {
    const cansada = t > c[4] - 0.2, jefeVe = t > jefeT - 0.3 && t < c[3], jefe7 = t > jefe7T - 0.35 && t < c[7];
    // la vendedora
    if (t < c[3]) posarVen(vivo({ x: 0.45, y: 3.9, cara: jefeVe ? (t > sentT ? 'triste' : 'sorpresa') : t > sil1T - 0.2 && t < c[2] ? 'triste' : 'normal',
      brazos: t < sil1T - 0.3 ? mezclar(POSES.quieto, ACERCA, 0.5 + 0.5 * Math.sin(t * 3)) : 'quieto', inclina: t < sil1T ? 3 * Math.sin(t * 2.4) : 0, alto: hop(t, sentT, 0.12) }, t, 0));
    else if (t < c[4]) posarVen(vivo({ ...camina(t, c[3] - 0.05, tacosT - 0.15, 0.45, 3.0, 3.9), cara: 'sonrisa', brazos: t > tacosT ? 'jarras' : undefined }, t, 0));
    else if (t < c[5]) posarVen(vivo({ x: 3.0, y: 3.9, cara: t > sangT ? 'triste' : 'neutro', brazos: mezclar(POSES.quieto, ENCOGE, prog(t, hinT, hinT + 0.3)), inclina: 4 * Math.sin(t * 1.3), ladeo: 6, aplastar: 1 - 0.04 * prog(t, hinT, sangT) }, t * 0.7, 0));
    else if (t < c[6]) posarVen(vivo({ x: 0.45, y: 3.9, cara: 'sonrisa', brazos: habla(t, 1), inclina: 2 }, t, 0));
    else posarVen(vivo({ x: 0.45, y: 3.9, cara: jefe7 ? 'serio' : 'sonrisa', ladeo: jefe7 ? 0 : -14, brazos: jefe7 ? 'quieto' : habla(t, 2), alto: hop(t, jefe7T - 0.3, 0.1) }, t, 0));
    const pv = VEN.raiz.position;
    // aros en las piernas hinchadas
    aroPierna.forEach((m, i) => { const on2 = t > hinT - 0.1 && t < c[5]; ver(m, on2, pv.x + (i ? 0.13 : -0.13), pv.y - 0.06, 0.45, 0.3 * (1 + 0.18 * Math.sin(t * 9 + i)) * back(lin(t, hinT - 0.1, hinT + 0.2)), 0.55 * (1 + 0.18 * Math.sin(t * 9 + i)), 0.55 + 0.2 * Math.sin(t * 9 + i)); });
    // la compañera
    COM.posar(vivo({ x: -2.4, y: 3.9, cara: jefe7 ? 'serio' : t > c[6] ? 'sonrisa' : cansada ? 'neutro' : 'normal', ladeo: t > c[6] && !jefe7 ? 14 : 0, brazos: t > c[6] && !jefe7 ? habla(t, 0) : 'quieto' }, t, 2));
    // la clienta: entra, se sienta y se queda cómoda
    const sientaT = cliT + 0.25;
    if (t < c[1] - 0.6 || t > sonrT - 0.25) CLI.posar(oculto);
    else if (t < sientaT) CLI.posar(vivo({ ...camina(t, c[1] - 0.6, sientaT, -2.0, S0.x, S0.y - 0.35), cara: 'feliz' }, t, 3));
    else { const b = prog(t, sientaT, sientaT + 0.35); CLI.posar(vivo({ x: S0.x, y: S0.y + 0.02 - 0.35 * (1 - b), cara: 'feliz', piernas: b > 0.5 ? SENTADA : undefined, alto: BAJA * b, brazos: mezclar(POSES.quieto, POSES.jarras, 0.6) }, t, 3)); }
    // el jefe: aparece detrás y señala
    const jefeOn = (t > jefeT - 0.5 && t < c[3] + 0.4) || jefe7;
    if (jefeOn) { const ent = jefe7 ? jefe7T - 0.35 : jefeT - 0.5;
      JEF.posar(vivo({ x: jefe7 ? -0.95 : 1.55, y: 4.75, cara: 'enojado', brazos: mezclar(POSES.quieto, jefe7 ? POSES.jarras : POSES.senala, prog(t, ent + 0.2, ent + 0.45)), alto: hop(t, ent, 0.25, 0.35) }, t, 4)); }
    else JEF.posar(oculto);
    // la fila del banco: tres clientes esperando
    const filaOn = t > c[5] - 0.4 && t < c[6] + 0.3;
    [F1, F2].forEach((P, i) => { if (!filaOn) return P.posar(oculto); P.posar(vivo({ ...camina(t, c[5] - 0.4 + i * 0.25, filaT + 0.2 + i * 0.25, -6.0 - i, -1.6 - i * 1.15, 1.7 - i * 0.15), cara: t > sonrT ? 'serio' : 'normal', brazos: t > sonrT && i ? 'jarras' : undefined }, t, 5 + i)); });
    [PAT, INS].forEach(P => P.posar(oculto)); billete.visible = acta.visible = false;
  } else {
    aroPierna.forEach(m => { m.visible = false; });
    const sienta = t > SIENTA, b = prog(t, SIENTA, SIENTA + 0.3);
    posarVen(vivo({ x: VX35, y: 3.85 + 0.15 * b, cara: sienta ? 'feliz' : t > persT ? 'sorpresa' : 'normal', piernas: b > 0.5 ? SENTADA : undefined, alto: BAJA * b + (sienta ? 0 : hop(t, persT, 0.15)),
      brazos: sienta ? mezclar(POSES.quieto, ARRIBA, 0.35) : t > CRUZ0 ? ARRIBA : t > persT ? TAPA : 'quieto' }, t, 0));
    // la compañera ya sentada en su silla nueva
    const bc = prog(t, persT + 0.3, persT + 0.6);
    COM.posar(vivo({ x: -2.4, y: 3.9 + 0.15 * bc, cara: bc > 0.5 ? 'feliz' : 'sorpresa', piernas: bc > 0.5 ? SENTADA : undefined, alto: BAJA * bc }, t, 2));
    CLI.posar(oculto); JEF.posar(oculto); F1.posar(oculto); F2.posar(oculto);
    // la multa: el inspector muestra el acta y el patrón paga
    const multaOn = t > c[15] - 0.3 && t < c[16];
    if (multaOn) {
      PAT.posar(vivo({ x: -2.75, y: 1.75, cara: t > multaT ? 'triste' : 'serio', brazos: t > falteT ? mezclar(POSES.quieto, ACERCA, prog(t, falteT, falteT + 0.3)) : 'jarras', alto: hop(t, multaT, 0.1) }, t, 6));
      INS.posar(vivo({ x: -1.35, y: 1.75, cara: 'serio', brazos: INSPOSE }, t, 7));
      const ha = manoMundo(INS, INSPOSE); acta.visible = true; acta.position.set(ha.x + 0.12, ha.y - 0.1, ha.z - 0.05); acta.rotation.z = 0;
      const hp = manoMundo(PAT, ACERCA), u = clamp01((t - multaT) / 0.5); billete.visible = t > falteT + 0.2;
      billete.position.set(lerp(hp.x, ha.x - 0.6, u), hp.y - 0.1, lerp(hp.z, ha.z - 0.45, u) + 0.25 * Math.sin(Math.PI * u)); billete.rotation.y = 0.4 * Math.sin(t * 6);
    } else { PAT.posar(oculto); INS.posar(oculto); billete.visible = acta.visible = false; }
  }
}

function casa(t, on) {
  gCasa.visible = on; if (!on) return;
  const sube = prog(t, piernT - 0.4, piernT + 0.1);
  posarVen(vivo({ x: CAMA.x - 1.2, y: CAMA.y - 0.6, cara: t > piernT ? 'feliz' : 'triste', piernas: mezclar(ESTIRADA, PIERNAS_ARRIBA, sube),
    brazos: mezclar(POSES.quieto, POSES.abierto, 0.6), alto: 0.98 }, t * 0.5, 0), true);
}

function calle(t, on) {
  gCalle.visible = on;
  if (!on) { [MIL, C1, C2, M1, M2, R1, R2].forEach(P => P.posar(oculto)); bandera.visible = false; palos.forEach(p => { p.visible = false; }); informe.visible = false; return; }
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  const huelga = t >= c[9];
  // la militante con el informe (frase 9)
  if (!huelga) {
    MIL.posar(vivo({ x: SX - 6.5, y: 2.45, cara: t > jornT ? 'enojado' : 'serio', brazos: ACERCA_DOS }, t, 8));
    informe.visible = true; informe.position.set(SX - 6.5, 2.2, 1.12 + 0.03 * Math.sin(t * 3)); informe.scale.setScalar(back(lin(t, infT - 0.3, infT)));
    C1.posar(vivo({ x: SX - 7.6, y: 1.9, cara: t > jornT ? 'sorpresa' : 'normal', ladeo: 8, alto: hop(t, jornT, 0.15) }, t, 9));
    COM.posar(vivo({ x: SX - 5.35, y: 1.9, cara: t > jornT ? 'triste' : 'normal', ladeo: -8, brazos: t > jornT ? TAPA : 'quieto' }, t, 2));
    [C2, M1, M2, R1, R2].forEach(P => P.posar(oculto)); posarVen(oculto); bandera.visible = false; palos.forEach(p => { p.visible = false; });
    return;
  }
  informe.visible = false; MIL.posar(oculto);
  // la marcha: avanza frente a la tienda; con los reemplazos, se frena y baja la bandera; con el reclamo, la levanta
  const xm = SX + lerp(-6.4, -2.0, prog(t, c[9] - 0.3, c[10] + 1.2)), anda = t < c[10] + 1.2;
  const baja = t > reempT - 0.2 && t < c[12] ? prog(t, reempT, pierdeT) : 0, sube = t > c[12] ? prog(t, reclT - 0.2, reclT + 0.3) : 0;
  const triste = baja > 0.3 && sube < 0.5;
  const marcha = (P, dx, y, f, extra = {}) => P.posar(vivo(anda ? { ...camina(t, c[9] - 0.3, c[10] + 1.2, xm - 5.4 + dx, xm + dx, y), x: xm + dx, cara: 'serio', ...extra }
    : { x: xm + dx, y, cara: triste ? 'triste' : sube > 0.5 ? (t > apagaT ? 'canchero' : 'serio') : 'serio', ...extra }, t, f));
  const brazoPalo = mezclar(POSES.saludo, POSES.quieto, 0.55 * baja * (1 - sube));
  marcha(C1, -1.05, 3.3, 9, { brazos: brazoPalo }); marcha(C2, 1.05, 3.3, 10, { brazos: brazoPalo });
  marcha(VEN, -0.2, 2.35, 0, sube > 0.3 ? { brazos: ARRIBA, alto: hop(t, reclT, 0.18) } : {}); VEN.raiz.rotation.y = 0;
  marcha(COM, 0.75, 2.35, 2, sube > 0.3 ? { brazos: mezclar(POSES.quieto, ARRIBA, 0.7) } : {});
  // la bandera entre los palos de C1 y C2
  const h1 = manoMundo(C1, brazoPalo), h2 = manoMundo(C2, brazoPalo);
  palos.forEach((p, i) => { const h = i ? h2 : h1; p.visible = true; p.position.set(h.x, h.y + 0.05, h.z + 0.4); });
  bandera.visible = true; bandera.position.set((h1.x + h2.x) / 2, h1.y + 0.05, (h1.z + h2.z) / 2 + 1.15); bandera.rotation.y = 0.04 * Math.sin(t * 2.5); bandera.rotation.x = 0.06 * Math.sin(t * 3.1);
  // los marítimos de brazos cruzados junto a la mercadería
  const mOn = t > c[10] - 0.2 && t < c[12];
  if (mOn) { M1.posar(vivo({ x: MER.x - 0.4, y: MER.y - 0.6, cara: 'serio', brazos: 'jarras', ladeo: t > mercT ? 10 * Math.sin(t * 7) : 0 }, t, 11));
    M2.posar(vivo({ x: MER.x + 1.6, y: MER.y - 0.4, cara: 'canchero', brazos: 'jarras' }, t, 12)); }
  else { M1.posar(oculto); M2.posar(oculto); }
  // los reemplazos entran a la tienda
  const rOn = t > c[11] - 0.3 && t < c[12] + 0.6;
  [R1, R2].forEach((P, i) => { if (!rOn) return P.posar(oculto); const t0 = c[11] - 0.3 + i * 0.35, t1 = pierdeT + 0.5 + i * 0.35, u = lin(t, t0, t1);
    P.posar(vivo({ ...camina(t, t0, t1, SX + 4.2 + i * 0.9, SX + 0.1 + i * 0.5, 6.4 + i * 0.25), cara: 'neutro', visible: u < 0.999 }, t, 13 + i)); });
}

k.run(t => {
  const x = camera.position.x;
  const enT = Math.abs(x) < 30, enC = Math.abs(x - CX) < 30, enS = Math.abs(x - SX) < 30;
  if (!enT) TODOS.filter(P => ![VEN, COM].includes(P)).forEach(P => P.posar(oculto));
  tienda(t, enT); casa(t, enC); calle(t, enS);
  if (enC) TODOS.filter(P => P !== VEN).forEach(P => P.posar(oculto));
  if (!enS) [MIL, C1, C2, M1, M2, R1, R2].forEach(P => P.posar(oculto));
});
