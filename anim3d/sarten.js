// "Le echó un VASO de agua a una sartén en llamas… y el fuego llegó al techo" (faceless, lote l2d-1).
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Decorados, lado a lado en x:
//   COCINA (0): la sartén en la cocina, contra la pared del fondo. El cocinero (celeste) a la izquierda, el tío (traje marrón) a la derecha.
//   MAQUETA (60): la sartén cortada al medio, gigante, sobre una cocina de prueba; un bombero (rojo, casco) al lado.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, back, popIn, hop, settle, vivo, camina, ARRIBA, TAPA, OIDOS, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';

const k = await montar('sarten');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, personaje, en } = L;
const azar = rng(11), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const BX = 60, PX = BX - 0.6;                        // maqueta: centro de la sartén cortada

// ---------- tiempos ----------
const fuego1T = at('fuego', 2), BOOM1 = fuego1T - 0.12, TH1 = BOOM1 - 0.5;
const IGN = at('prende', c[3]);
const rieT = at('rie', c[4]), aguaT = at('agua', c[4] + 1.5);
const llenaT = at('llena', c[5]), tiraT = at('tira', c[5]), TH2 = tiraT - 0.05;
const hundeT = at('hunde', c[6]), calienteT = at('caliente', c[7]);
const vaporT = at('vapor', c[8]), instT = at('instante', c[8]);
const ocupaT = at('ocupa', c[9]), milT = at('mil', c[9]);
const globoT = at('globo', c[10]), inflaT = at('infla', c[10]);
const SHOOT = at('disparado', c[11]), gotT = at('gotitas', c[11]);
const rodeT = at('rodeada', c[12]), PR = at('prende', c[12]) - 0.25;
const BOOM2 = at('bola', c[13]) - 0.1;
const primT = at('primera', c[14]);
const GAS = at('gas', c[15]) + 0.1, ponT = at('ponerle', c[15]), TAPAT = at('tapa', c[15]) + 0.1;
const ahogaT = at('ahoga', c[16]);
const tapa18T = at('tapa', c[17]), NUNCA = at('nunca', c[17]);

// ---------- materiales ----------
const [piso, muro, pisoB, muroB] = await Promise.all([
  L.pbr('brown_planks_05', 0.35, [1.2, 1.05, 0.9]), toon([0.99, 0.80, 0.50], 0.82),
  L.pbr('asphalt_02', 0.3, [1.0, 1.0, 1.05]), toon([0.70, 0.84, 0.90], 0.82)]);
await L.cargarPiezas();
const marco = toon([0.95, 0.95, 0.92], 0.8), vidrio = liso([0.03, 0.04, 0.05], 0.06, [0.55, 0.80, 1.0], 0.5);
const mueble = toon([0.16, 0.50, 0.52], 0.7), mesada = toon([0.93, 0.88, 0.78], 0.8), blanco = toon([0.95, 0.95, 0.96], 0.8);
const negro = toon([0.10, 0.10, 0.12], 0.7), gris = toon([0.55, 0.58, 0.62], 0.7), grisOsc = toon([0.24, 0.25, 0.29], 0.7);
const azulejo = toon([0.98, 0.95, 0.86], 0.85), heladeraMat = toon([0.80, 0.90, 0.94], 0.8), techoMat = toon([0.96, 0.93, 0.86], 0.75);
const aceiteMat = plano([1.0, 0.60, 0.06]), aguaMat = toon([0.16, 0.50, 1.0], 0.8), vasoMat = toon([0.78, 0.92, 1.0], 0.85);
const rojo = toon([0.88, 0.14, 0.12], 0.7), amarillo = toon([0.98, 0.80, 0.15], 0.75), madera = toon([0.62, 0.40, 0.20], 0.7);
const vaporMat = toon([0.96, 0.98, 1.0], 0.9), brasaMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.25, 0.05), transparent: true });

const fx = efectos(L), { lienzo, bolaTex, llamaTex, aroTex, cruzTex, figura, ver, llamaEn, explosion } = fx;
const { ventana } = decorado(L, { marco, vidrio, repisa: marco });
const llamaAzulTex = lienzo(128, 160, g => { const gota = (w, h, col) => { g.beginPath(); g.moveTo(64, 150 - h); g.bezierCurveTo(64 + w * 0.3, 150 - h * 0.6, 64 + w, 150 - h * 0.4, 64 + w * 0.6, 146); g.lineTo(64 - w * 0.6, 146);
  g.bezierCurveTo(64 - w, 150 - h * 0.4, 64 - w * 0.3, 150 - h * 0.6, 64, 150 - h); g.closePath(); g.fillStyle = col; };
  g.lineJoin = 'round'; gota(52, 138, '#2f8cff'); g.lineWidth = 9; g.strokeStyle = '#181420'; g.stroke(); g.fill(); gota(28, 80, '#bfe6ff'); g.fill(); });
const esf = (r, mat, padre, seg = 18) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.66)), mat); m.castShadow = true; padre.add(m); return m; };
const mano = (P, pts, i) => mundo.worldToLocal(P.cuerpo.localToWorld(new THREE.Vector3(pts[i][2][0], -0.03, pts[i][2][1])));
const pts = b => typeof b === 'string' ? POSES[b] : b;
const LANZA0 = [[[-0.27, 1.02], [-0.64, 1.10], [-0.74, 1.50]], POSES.quieto[1]];      // el vaso en alto, mano izquierda
const LANZA1 = [[[-0.27, 1.02], [-0.66, 1.00], [-1.02, 0.96]], POSES.quieto[1]];      // lo vuelca hacia la izquierda
const VASO_BAJO = [[[-0.27, 1.02], [-0.52, 0.80], [-0.56, 0.52]], POSES.quieto[1]];
const SALUDO_IZQ = [POSES.saludo[1].map(p => [-p[0], p[1]]), POSES.quieto[1]];

// habitación: piso, pared del fondo (con hueco de ventana opcional), laterales y techo
function sala(X, matPiso, matMuro, alto, vent) {
  caja([11.4, 13, 0.2], [X, -1.5, -0.1], matPiso);
  const pared = (x0, x1, z0, z1) => caja([x1 - x0, 0.4, z1 - z0], [X + (x0 + x1) / 2, 4.7, (z0 + z1) / 2], matMuro);
  if (vent) { const [vx0, vx1, vz0, vz1] = vent; pared(-5.7, vx0, 0, alto); pared(vx1, 5.7, 0, alto); pared(vx0, vx1, 0, vz0); pared(vx0, vx1, vz1, alto);
    const cx = X + (vx0 + vx1) / 2, cz = (vz0 + vz1) / 2;
    caja([vx1 - vx0, 0.12, 0.08], [cx, 4.5, cz], marco); caja([0.08, 0.12, vz1 - vz0], [cx, 4.5, cz], marco);
    for (const z of [vz0, vz1]) caja([vx1 - vx0 + 0.24, 0.5, 0.12], [cx, 4.55, z], marco); for (const x of [vx0, vx1]) caja([0.12, 0.5, vz1 - vz0 + 0.24], [X + x, 4.55, cz], marco);
  } else pared(-5.7, 5.7, 0, alto);
  for (const s of [-1, 1]) caja([0.4, 13, alto], [X + s * 5.7, -1.5, alto / 2], matMuro);
  caja([11.8, 13, 0.3], [X, -1.5, alto + 0.15], techoMat);
  caja([11.4, 0.1, 0.22], [X, 4.48, 0.11], marco);                                     // zócalo
}

// ============================== COCINA ==============================
const gCocina = en(new THREE.Group()); mundo.add(gCocina);
const ALTO = 4.7, PAN = V(0, 3.55, 1.12);
sala(0, piso, muro, ALTO, [-3.0, -1.1, 2.0, 3.7]);
caja([11.4, 0.06, 1.0], [0, 4.47, 1.6], azulejo);                                       // azulejos sobre la mesada
for (let i = 0; i < 22; i++) caja([0.02, 0.07, 1.0], [-5.5 + i * 0.5, 4.46, 1.6], gris);
caja([11.4, 0.07, 0.03], [0, 4.46, 1.6], gris);
// muebles de abajo y mesada (a los lados de la cocina)
for (const [x0, x1] of [[-2.9, -0.82], [0.82, 5.5]]) { caja([x1 - x0, 1.25, 0.95], [(x0 + x1) / 2, 3.85, 0.475], mueble); caja([x1 - x0 + 0.06, 1.33, 0.09], [(x0 + x1) / 2, 3.83, 1.0], mesada);
  for (let x = x0 + 0.1; x < x1 - 0.5; x += 1.0) { caja([0.86, 0.04, 0.72], [x + 0.45, 3.21, 0.5], toon([0.20, 0.58, 0.60], 0.7)); caja([0.26, 0.05, 0.05], [x + 0.45, 3.18, 0.78], amarillo); } }
// la cocina (aparato): cuerpo blanco, horno, perillas y hornalla
caja([1.6, 1.28, 1.02], [0, 3.84, 0.51], blanco); caja([1.2, 0.04, 0.55], [0, 3.185, 0.42], grisOsc); caja([1.0, 0.05, 0.05], [0, 3.16, 0.74], gris);
caja([1.6, 0.05, 0.2], [0, 3.19, 0.92], gris);
const perillas = [-0.54, -0.18, 0.18, 0.54].map(x => { const p = cil(0.07, 0.07, [x, 3.14, 0.92], negro, 14); p.rotation.x = Math.PI / 2; return p; });
const marcaPerilla = caja([0.03, 0.03, 0.09], [-0.18, 3.09, 0.95], rojo);
caja([1.6, 1.28, 0.04], [0, 3.84, 1.04], grisOsc); cil(0.30, 0.05, [PAN.x, PAN.y, 1.085], negro, 20); cil(0.22, 0.04, [0.45, 4.15, 1.08], negro, 16); cil(0.22, 0.04, [-0.45, 4.15, 1.08], negro, 16);
// la sartén: cuerpo, aceite y mango (hacia el cocinero)
cil(0.37, 0.15, [PAN.x, PAN.y, PAN.z + 0.075], negro, 28); const aceite = cil(0.335, 0.02, [PAN.x, PAN.y, PAN.z + 0.155], aceiteMat, 28); aceite.castShadow = false;
caja([0.62, 0.08, 0.05], [PAN.x - 0.66, PAN.y, PAN.z + 0.12], madera);
const tapa = new THREE.Group(); gCocina.add(tapa); cil(0.40, 0.045, [0, 0, 0], gris, 28, tapa); cil(0.34, 0.03, [0, 0, 0.035], toon([0.70, 0.73, 0.77], 0.7), 28, tapa); cil(0.06, 0.09, [0, 0, 0.09], negro, 14, tapa);
// pileta y canilla, a la derecha
const SINK = V(3.45, 3.7, 1.05);
caja([1.2, 0.8, 0.04], [SINK.x, SINK.y, 1.05], gris); caja([1.0, 0.6, 0.03], [SINK.x, SINK.y, 1.075], grisOsc);
cil(0.045, 0.75, [SINK.x, 4.2, 1.42], gris, 12); const pico = cil(0.04, 0.5, [SINK.x, 3.97, 1.78], gris, 12); pico.rotation.x = Math.PI / 2;
const chorro = cil(0.035, 0.62, [SINK.x, 3.74, 1.45], aguaMat, 10); chorro.castShadow = false;
// alacena, heladera, estante y lámpara
caja([3.4, 0.75, 1.15], [3.3, 4.12, 3.35], mueble); for (const x of [2.15, 3.3, 4.45]) { caja([1.0, 0.04, 0.95], [x, 3.73, 3.35], toon([0.20, 0.58, 0.60], 0.7)); caja([0.05, 0.05, 0.26], [x - 0.36, 3.7, 3.05], amarillo); }
caja([1.7, 1.4, 3.3], [-4.3, 3.8, 1.65], heladeraMat); caja([1.6, 0.04, 0.03], [-4.3, 3.09, 2.3], gris); for (const z of [1.5, 2.75]) caja([0.07, 0.07, 0.6], [-3.68, 3.07, z], gris);
caja([1.5, 0.3, 0.07], [0.0, 4.35, 2.75], madera);                                     // barra con cucharones, sobre la cocina
for (const [x, col] of [[-0.5, rojo], [-0.17, amarillo], [0.17, gris], [0.5, rojo]]) { caja([0.04, 0.03, 0.5], [x, 4.3, 2.45], col); esf(0.08, col, gCocina).position.set(x, 4.3, 2.17); }
for (const [x, col, h] of [[1.25, rojo, 0.36], [1.65, amarillo, 0.28], [2.6, blanco, 0.3]]) cil(0.14, h, [x, 4.05, 1.045 + h / 2], col, 16);
for (const [x, r] of [[-2.05, 0.2], [-1.6, 0.15]]) { cil(r, 0.26, [x, 4.25, 2.13 + 0.0], toon([0.80, 0.42, 0.22], 0.7), 16); esf(r * 1.5, toon([0.25, 0.62, 0.20], 0.75), gCocina, 10).position.set(x, 4.25, 2.5); }
caja([2.0, 0.5, 0.06], [-2.05, 4.3, 1.97], marco);
cable([0, 0.5, ALTO], [0, 0.5, 3.9], 0); const pantalla = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.36, 20, 1, true).rotateX(Math.PI / 2), amarillo); pantalla.material.side = THREE.DoubleSide; pantalla.position.set(0, 0.5, 3.8); gCocina.add(pantalla);
caja([3.6, 2.4, 0.03], [0, 1.6, 0.015], toon([0.80, 0.26, 0.22], 0.8)); caja([3.2, 2.0, 0.035], [0, 1.6, 0.017], toon([0.95, 0.82, 0.60], 0.85));   // alfombra
// fuego, humo y agua de la cocina
const llamaPan = [0, 1, 2].map(() => figura(llamaTex, [1, 1, 1], gCocina)), llamaGas = [-0.2, 0, 0.2].map(() => figura(llamaAzulTex, [1, 1, 1], gCocina));
const llamaTecho = [[-0.9, 3.3, 2.4, 2.2], [0.9, 3.3, 2.4, 2.2], [-1.9, 3.4, 3.1, 1.5], [1.9, 3.4, 3.1, 1.5], [2.6, 3.7, 3.93, 1.1], [3.9, 3.7, 3.93, 0.9], [-4.2, 3.3, 3.3, 1.2], [-2.0, 3.5, 1.05, 0.9]].map(([x, y, z, k], i) => ({ m: figura(llamaTex, [1, 1, 1], gCocina), x, y, z, k, f: i * 1.3, d: i * 0.07 }));
const fuegos = Array.from({ length: 14 }, () => figura(bolaTex, [1, 1, 1], gCocina));
const humoPan = Array.from({ length: 5 }, (_, i) => ({ m: figura(bolaTex, [0.42, 0.42, 0.45], gCocina), f: i / 5 }));
const humoTecho = Array.from({ length: 9 }, (_, i) => ({ m: figura(bolaTex, [0.15, 0.14, 0.16], gCocina), x: -3.6 + i * 0.9, f: entre(0, 9), r: entre(1.0, 1.7) }));
const lamidas = [-1, 1].map(() => figura(llamaTex, [1, 1, 1], gCocina));
const vaso = new THREE.Group(); gCocina.add(vaso); cil(0.085, 0.22, [0, 0, 0], vasoMat, 14, vaso); const aguaVaso = cil(0.07, 0.15, [0, 0, -0.02], aguaMat, 14, vaso);
const GOTAS = [[0, 0, 0.10], [0.09, 0.06, 0.08], [-0.08, -0.05, 0.075], [0.03, -0.1, 0.065], [-0.05, 0.1, 0.06], [0.13, -0.03, 0.05]].map(([dx, dz, r]) => ({ m: esf(r, aguaMat, gCocina, 12), dx, dz }));
const cruz = figura(cruzTex, [1, 1, 1], gCocina);
const chispas = Array.from({ length: 16 }, (_, i) => ({ m: figura(bolaTex, [3.0, 1.5, 0.3], gCocina), a: i * 0.4, v: entre(2.5, 5.5), w: entre(-1, 1) }));

// ============================== MAQUETA: la sartén cortada ==============================
const gMaq = en(new THREE.Group()); mundo.add(gMaq);
sala(BX, pisoB, muroB, 6.4, null);
caja([11.4, 0.08, 0.5], [BX, 4.46, 1.3], rojo);                                          // franja roja del cuartel
caja([11.4, 0.08, 0.14], [BX, 4.46, 1.75], marco);
for (const x of [BX + 4.2, BX + 4.75]) { cil(0.2, 0.9, [x, 3.9, 0.45], rojo, 16); cil(0.07, 0.2, [x, 3.9, 1.0], negro, 10); }
caja([1.1, 0.5, 2.6], [BX - 4.6, 4.2, 1.3], rojo); caja([0.9, 0.05, 1.0], [BX - 4.6, 3.93, 1.8], marco);
// la cocina de prueba y la sartén en corte (la cara de adelante está abierta: se ve el aceite)
caja([3.9, 1.6, 1.0], [PX, 1.2, 0.5], blanco); caja([3.9, 0.05, 0.22], [PX, 0.39, 0.84], gris); for (const x of [-1.4, -0.9, 0.9, 1.4]) cil(0.09, 0.08, [PX + x, 0.34, 0.84], negro, 14).rotation.x = Math.PI / 2;
caja([3.9, 1.6, 0.05], [PX, 1.2, 1.02], grisOsc);
const cartel100 = texto('+100 °C', 0.26, '#ff4a1a', { padre: gMaq }); cartel100.position.set(PX, 0.355, 0.44);
const placa100 = caja([1.9, 0.04, 0.52], [PX, 0.395, 0.44], negro);
const ZF = 1.40, ZA = 1.50, OILH = 0.5, RIM = 2.5;                                      // fondo, base del aceite, alto del aceite, borde
caja([3.0, 1.0, 0.1], [PX, 1.2, ZF + 0.05], negro); for (const s of [-1, 1]) caja([0.1, 1.0, RIM - ZF], [PX + s * 1.45, 1.2, (RIM + ZF) / 2], negro);
caja([3.0, 0.08, RIM - ZF], [PX, 1.68, (RIM + ZF) / 2], grisOsc); caja([0.6, 0.16, 0.12], [PX - 1.8, 1.2, RIM - 0.2], madera);
const brasa = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.04, 0.1), brasaMat); brasa.position.set(PX, 0.69, ZF + 0.05); gMaq.add(brasa);
const oil = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 1), aceiteMat); gMaq.add(oil);
const llamaHorn = [-1.0, -0.5, 0, 0.5, 1.0].map(x => ({ m: figura(llamaAzulTex, [1, 1, 1], gMaq), x }));
const llamaOil = [-1.05, -0.5, 0.05, 0.6, 1.1].map((x, i) => ({ m: figura(llamaTex, [1, 1, 1], gMaq), x, k: [0.8, 1.05, 0.9, 1.1, 0.75][i], f: i * 1.7 }));
const AGUA_B = [[0, 0, 0.20], [0.2, 0.1, 0.15], [-0.19, 0.07, 0.14], [0.08, -0.15, 0.13], [-0.1, -0.13, 0.12]].map(([dx, dz, r]) => ({ m: esf(r, aguaMat, gMaq), dx, dz }));
const burbujitas = Array.from({ length: 7 }, (_, i) => ({ m: esf(0.07, vaporMat, gMaq, 10), x: entre(-0.5, 0.5), f: entre(0, 9) }));
const burbuja = esf(1, vaporMat, gMaq, 28); burbuja.castShadow = false;
const cartel1700 = texto('×1700', 0.22, '#1e1428', { padre: gMaq });
const globo = esf(1, rojo, gMaq, 24), hiloGlobo = caja([0.012, 0.012, 1], [0, 0, 0], negro);
const NG = 130, gotitas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), liso([1.0, 0.60, 0.08], 0.6, [1.0, 0.55, 0.05], 0.7), NG); gotitas.frustumCulled = false; gMaq.add(gotitas);
const GOT = Array.from({ length: NG }, () => ({ x: entre(-1.3, 1.3), vx: entre(-1.1, 1.1), y: entre(0.5, 1.6), vz: entre(3.2, 7.6), s: entre(0.04, 0.075), d: entre(0, 0.15) }));
const llamaGot = Array.from({ length: 28 }, (_, i) => ({ m: figura(llamaTex, [1, 1, 1], gMaq), i: Math.floor(i * NG / 28), d: entre(0, 0.9) }));
const aroGot = Array.from({ length: 7 }, (_, i) => ({ m: figura(aroTex, [1, 1, 1], gMaq), i: Math.floor(i * NG / 28) * 4 % NG }));
const vaporPuf = Array.from({ length: 8 }, (_, i) => ({ m: figura(bolaTex, [0.9, 0.92, 0.95], gMaq), a: i * 0.8 }));
en(null);

// ============================== personajes ==============================
const K = personaje({ ropa: 'remera_celeste', sombrero: 'pelo_marron', manos: 'mano_clara', calzado: 'zapato' });                       // el cocinero
const T = personaje({ ropa: 'traje_marron', sombrero: 'pelo_gris', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato_marron' }); // el tío
const B = personaje({ ropa: 'rojo', sombrero: 'casco', manos: 'mano', calzado: 'bota' });                                                // el bombero
const KX = -1.3, TX = 1.55, KY = 2.6, TY = 2.5, BXP = PX + 2.05;

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [1.0, -3.9, 2.3], look: [0.2, 3.4, 2.0], des: 0.35 },
  { t: 1.3, pos: [0.25, -3.1, 2.25], look: [0.1, 3.4, 1.9], des: 0.35 },
  { t: TH1 - 0.15, pos: [0.12, -2.6, 2.2], look: [0.12, 3.5, 1.85], des: 0.4 },
  { t: BOOM1 + 0.04, pos: [0, -6.0, 2.3], look: [0, 3.3, 3.2], des: 0.35 },
  { t: c[1], pos: [1.75, -1.1, 2.2], look: [1.95, 2.5, 2.0] },
  { t: c[2], pos: [0.3, -1.6, 2.15], look: [0, 3.55, 1.4], cut: true },
  { t: c[2] + 1.3, pos: [0.15, 0.5, 1.9], look: [0, 3.55, 1.25], foco: 3 },
  { t: c[3], pos: [0.1, 0.9, 1.8], look: [0, 3.55, 1.3], foco: 2.7, glide: true },
  { t: IGN + 0.1, pos: [-1.2, -3.6, 2.25], look: [-1.2, 3.0, 2.0], des: 0.35 },
  { t: c[4], pos: [0.1, -4.0, 2.3], look: [0.1, 3.0, 2.1], des: 0.35 },
  { t: rieT - 0.1, pos: [1.35, -1.3, 2.2], look: [1.55, 2.5, 2.0] },
  { t: aguaT - 0.45, pos: [2.2, -2.6, 2.2], look: [2.5, 3.0, 1.9], des: 0.4 },
  { t: c[5], pos: [2.9, -1.9, 2.15], look: [3.1, 3.0, 1.7] },
  { t: tiraT - 0.75, pos: [0.4, -3.2, 2.2], look: [0.3, 3.3, 1.9], des: 0.35 },
  { t: c[6], pos: [PX + 0.6, -6.0, 2.5], look: [PX + 0.6, 1.2, 2.5], cut: true, des: 0.35 },
  { t: hundeT - 0.2, pos: [PX, -2.7, 2.0], look: [PX, 1.0, 1.8], foco: 3.5 },
  { t: c[7], pos: [PX - 0.15, -2.6, 1.5], look: [PX, 1.0, 1.05], foco: 3.4 },
  { t: calienteT - 0.2, pos: [PX + 0.1, -1.9, 1.45], look: [PX, 1.0, 1.1], foco: 2.7, glide: true },
  { t: c[8], pos: [PX, -2.4, 1.9], look: [PX, 1.0, 1.65], foco: 3.2 },
  { t: vaporT - 0.1, pos: [PX + 0.1, -1.8, 1.8], look: [PX, 1.0, 1.6], foco: 2.6 },
  { t: c[9], pos: [PX + 0.55, -4.9, 2.3], look: [PX + 0.55, 1.0, 2.1], des: 0.35 },
  { t: milT - 0.15, pos: [PX + 0.05, -2.6, 2.05], look: [PX, 1.0, 1.85], foco: 3.4 },
  { t: c[10], pos: [PX + 0.65, -5.0, 2.35], look: [PX + 0.65, 1.0, 2.5], des: 0.35 },
  { t: inflaT - 0.05, pos: [PX + 0.55, -4.5, 2.25], look: [PX + 0.55, 1.0, 2.3], des: 0.4 },
  { t: c[11], pos: [PX + 0.5, -5.4, 2.3], look: [PX + 0.5, 1.0, 2.7], des: 0.35 },
  { t: SHOOT + 0.05, pos: [PX + 0.4, -6.6, 2.3], look: [PX + 0.4, 1.0, 3.9], des: 0.35 },
  { t: gotT - 0.2, pos: [PX + 0.4, -5.8, 2.4], look: [PX + 0.4, 1.0, 4.0], des: 0.35, glide: true },
  { t: c[12], pos: [PX, -3.4, 2.7], look: [PX, 1.0, 4.3], foco: 4.8 },
  { t: PR - 0.05, pos: [PX + 0.25, -2.5, 2.9], look: [PX, 1.0, 4.5], foco: 4.0, glide: true },
  { t: c[13], pos: [0.15, -3.2, 2.2], look: [0.15, 3.4, 1.9], cut: true, des: 0.4 },
  { t: BOOM2 + 0.04, pos: [0, -6.2, 2.3], look: [0, 3.3, 3.2], des: 0.35 },
  { t: c[14], pos: [0.3, -7.0, 2.4], look: [0, 3.0, 2.9], des: 0.35 },
  { t: primT + 0.2, pos: [-0.2, -6.0, 2.3], look: [0, 3.0, 2.6], des: 0.35, glide: true },
  { t: c[15], pos: [-0.35, -2.9, 2.2], look: [-0.4, 3.3, 1.8], cut: true, des: 0.4 },
  { t: GAS - 0.45, pos: [-0.45, -1.0, 1.9], look: [-0.4, 3.3, 1.3] },
  { t: ponT - 0.3, pos: [-0.4, -1.9, 2.2], look: [-0.4, 3.3, 1.85] },
  { t: TAPAT - 0.1, pos: [-0.3, -0.8, 2.0], look: [-0.25, 3.5, 1.5] },
  { t: c[16], pos: [0.1, 0.6, 1.8], look: [0, 3.55, 1.3], foco: 3 },
  { t: ahogaT, pos: [0.05, 1.1, 1.7], look: [0, 3.55, 1.3], foco: 2.5, glide: true },
  { t: c[17], pos: [0.3, -3.6, 2.3], look: [0.25, 3.0, 2.0], des: 0.35 },
  { t: NUNCA - 0.15, pos: [0.25, -2.4, 2.25], look: [0.22, 2.8, 2.05], des: 0.4 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size, html) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px';
  if (html) { o.el.innerHTML = html; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '1000px'; o.el.style.lineHeight = '1.1'; } return o; };
grande('¡HASTA EL TECHO!', BOOM1 + 0.15, c[1] - 0.05, 80);
grande('1.ª CAUSA DE INCENDIOS', c[14] + 0.1, c[15] - 0.1, 70, '1.ª CAUSA DE<br>INCENDIOS EN CASAS');
grande('TAPA, NUNCA AGUA', tapa18T, END, 80);
tag({ text: 'Aceite', en: [PAN.x, PAN.y, PAN.z + 0.16], off: [200, -250], from: c[2] + 1.0, to: c[3] - 0.05 });
tag({ text: 'Se prende solo', en: [PAN.x, PAN.y, PAN.z + 0.5], off: [-190, -330], from: IGN + 0.1, to: IGN + 0.25 + 0.9 });
tag({ text: 'El tío', en: () => T.punto(0, 1.95), off: [-150, -130], from: rieT - 0.05, to: aguaT - 0.5 });
tag({ text: 'Agua', en: () => AGUA_B[0].m.getWorldPosition(new THREE.Vector3()), off: [210, -40], from: c[6] + 0.45, to: c[7] - 0.1 });
tag({ text: 'Aceite', en: [PX - 0.9, 0.7, ZA + 0.3], off: [-150, 250], from: c[6] + 0.9, to: c[7] - 0.1 });
tag({ text: 'Vapor', en: [PX, 0.7, ZA + 0.1], off: [230, 170], from: vaporT + 0.1, to: c[9] - 0.1 });
tag({ text: 'Bombero', en: () => B.punto(0, 1.95), off: [-40, -170], from: c[9] + 0.1, to: milT - 0.2 });
tag({ text: 'Gotitas de aceite', en: [PX, 1.0, 4.2], off: [0, -520], from: gotT - 0.1, to: c[12] - 0.1 });
tag({ text: 'Aire', en: () => { gotitas.getMatrixAt(aroGot[0].i, m4); return gMaq.localToWorld(new THREE.Vector3().setFromMatrixPosition(m4)); }, off: [230, -120], from: rodeT, to: PR + 0.3 });
tag({ text: 'Cortar el gas', en: [-0.18, 3.1, 0.95], off: [250, 190], from: GAS - 0.3, to: ponT - 0.35 });
tag({ text: 'Sin aire', en: [PAN.x, PAN.y, PAN.z + 0.3], off: [220, -260], from: c[16] + 0.15, to: c[17] - 0.1 });

// ---------- sonidos ----------
sfx(0.1, 'hiss', 0.25); sfx(TH1 + 0.1, 'splash', 0.5); sfx(BOOM1 - 0.02, 'riser_to', 0.5); sfx(BOOM1, 'boom', 0.85); sfx(BOOM1 + 0.1, 'thud', 0.5);
sfx(IGN, 'puff', 0.7); sfx(c[4] - 0.5, 'step', 0.4); sfx(c[4] - 0.2, 'step', 0.4); sfx(llenaT, 'splash', 0.35); sfx(TH2 + 0.1, 'splash', 0.5);
sfx(hundeT, 'tap', 0.4); sfx(vaporT, 'hiss', 0.4); sfx(inflaT, 'puff', 0.6); sfx(SHOOT - 0.02, 'puff', 0.9); sfx(SHOOT, 'thud', 0.5);
sfx(PR + 0.05, 'puff', 0.5); sfx(PR + 0.4, 'puff', 0.5);
sfx(BOOM2 - 0.03, 'riser_to', 0.8); sfx(BOOM2, 'boom', 0.9); sfx(GAS, 'tap', 0.5); sfx(TAPAT, 'clang', 0.5); sfx(ahogaT, 'hiss', 0.3); sfx(NUNCA, 'thud', 0.4);
k.destello(BOOM1, 0.55, '#fff3c4', 0.95); k.sacudir(BOOM1, 0.16, 0.9);
k.destello(BOOM2, 0.6, '#ffe9a8', 1); k.sacudir(BOOM2, 0.2, 0.9);
k.sacudir(SHOOT, 0.08, 0.5);

// ============================== línea de tiempo ==============================
const oculto = { visible: false }, m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(), p4 = new THREE.Vector3();
const ponerVaso = (P, brazos, i, lleno, vuelca = 0) => { const h = mano(P, pts(brazos), i); vaso.visible = true; vaso.position.set(h.x, h.y - 0.05, h.z + 0.08); vaso.rotation.y = -vuelca * 1.9; aguaVaso.visible = lleno; return h; };
// el agua que vuela del vaso a la sartén entre t0 y t0 + 0.33
function aguaVuela(t, t0, desde) {
  const u = (t - t0) / 0.33, on = u > 0 && u < 1;
  GOTAS.forEach((g, i) => { g.m.visible = on; if (!on) return; const e = clamp01(u - i * 0.03);
    g.m.position.set(lerp(desde.x - 0.1, PAN.x + g.dx * 0.6, e) + g.dx * (1 - e), lerp(desde.y, PAN.y, e), lerp(desde.z, PAN.z + 0.2, e) + 0.45 * Math.sin(e * Math.PI) + g.dz); });
  return t0 + 0.33;
}
// la columna de fuego que llega al techo desde t0
function alTecho(t, t0) {
  const on = t > t0, kc = on ? back(lin(t, t0, t0 + 0.22)) * (1 + 0.22 * Math.exp(-(t - t0) * 3)) : 0;
  llamaEn(llamaPan[0], t, PAN.x, PAN.y - 0.05, PAN.z + 0.1, 3.75 * kc, 1); llamaEn(llamaPan[1], t, PAN.x - 0.55, PAN.y - 0.1, PAN.z + 0.1, 2.5 * kc, 3); llamaEn(llamaPan[2], t, PAN.x + 0.5, PAN.y - 0.12, PAN.z + 0.1, 2.8 * kc, 5);
  llamaTecho.forEach(f => llamaEn(f.m, t, f.x, f.y, f.z, on ? f.k * back(lin(t, t0 + 0.15 + f.d, t0 + 0.45 + f.d)) : 0, f.f));
  explosion(t, t0, V(0, 3.0, 3.3), 4.4, fuegos);
  humoTecho.forEach((h, i) => { const u = ((t - t0) * 0.25 + h.f) % 1; ver(h.m, on && t - t0 > 0.5, h.x + 0.4 * Math.sin(t * 0.8 + h.f), 2.6, ALTO - 0.5 + 0.2 * Math.sin(t + i), h.r * (1 + 0.5 * u), h.r * (0.8 + 0.4 * u), 0.7 * prog(t, t0 + 0.5, t0 + 1.1)); });
  chispas.forEach(s => { const u = (t - t0) / 0.9; ver(s.m, u > 0 && u < 1, PAN.x + Math.cos(s.a) * s.v * 0.5 * u, PAN.y - 0.6 * u, PAN.z + 0.4 + Math.abs(Math.sin(s.a)) * s.v * 0.8 * u - 2.2 * u * u, 0.12 * (1 - u) + 0.03); });
}
const apagaTecho = () => { [...llamaTecho.map(f => f.m), ...fuegos, ...humoTecho.map(h => h.m), ...chispas.map(s => s.m)].forEach(m => { m.visible = false; }); };
const fuegoPan = (t, kf) => { llamaEn(llamaPan[0], t, PAN.x, PAN.y - 0.05, PAN.z + 0.12, kf, 1); llamaEn(llamaPan[1], t, PAN.x - 0.17, PAN.y - 0.08, PAN.z + 0.12, kf * 0.62, 3); llamaEn(llamaPan[2], t, PAN.x + 0.16, PAN.y - 0.1, PAN.z + 0.12, kf * 0.7, 5); };

function cocina(t, on) {
  gCocina.visible = on; if (!on) { K.posar(oculto); T.posar(oculto); return; }
  const fase = t < c[2] ? 'gancho' : t < c[6] ? 'previa' : t < c[15] ? 'bola' : 'tapa';
  pantalla.rotation.y = 0.05 * Math.sin(t * 1.7);
  let gas = true; vaso.visible = false; cruz.visible = false; tapa.visible = false; chorro.visible = false; lamidas.forEach(m => { m.visible = false; });
  GOTAS.forEach(g => { g.m.visible = false; }); humoPan.forEach(h => { h.m.visible = false; });

  if (fase === 'gancho' || fase === 'bola') {
    const t0 = fase === 'gancho' ? BOOM1 : BOOM2, th = fase === 'gancho' ? TH1 : c[13] - 0.25, ya = t > t0;
    if (ya) alTecho(t, t0); else { apagaTecho(); fuegoPan(t, 0.95 + 0.12 * Math.sin(t * 7) + 0.5 * prog(t, th + 0.4, t0)); }
    // el tío: llega con el vaso, lo levanta y lo vuelca
    const vuelca = prog(t, th, th + 0.18);
    let tp, tb;
    if (ya) { const atras = prog(t, t0, t0 + 0.3), huye = fase === 'bola' ? prog(t, c[14], c[14] + 1.2) : 0; tb = t > t0 + 1.0 && fase === 'gancho' ? mezclar(ARRIBA, ENCOGE, prog(t, c[1] - 0.2, c[1] + 0.15)) : ARRIBA;
      tp = { x: TX + 0.45 * atras - 0.6 * huye, y: TY - 1.1 * huye, cara: fase === 'gancho' && t > c[1] + 0.5 ? 'triste' : 'sorpresa', brazos: tb, alto: hop(t, t0 + 0.02, 0.32, 0.42) + (huye > 0 && huye < 1 ? 0.06 * Math.abs(Math.sin(t * 12)) : 0), aplastar: settle(t, t0, 0.2) }; }
    else if (fase === 'gancho' && t < 1.45) { tb = LANZA0; tp = { ...camina(t, -0.9, 1.45, 2.75, TX, TY), cara: 'canchero', brazos: tb }; tp.brazos = LANZA0; }
    else { tb = mezclar(LANZA0, LANZA1, vuelca); tp = { x: TX, y: TY, cara: 'canchero', brazos: tb, inclina: -7 * vuelca, alto: hop(t, th - 0.25, 0.1, 0.3) }; }
    T.posar(vivo(tp, t, 2));
    if (!ya || t < t0 + 0.25) { const h = ponerVaso(T, tb, 0, t < th + 0.1, ya ? 0 : vuelca); if (!ya) aguaVuela(t, th + 0.1, h); }
    // el cocinero: desesperado
    const huyeK = fase === 'bola' ? prog(t, c[14], c[14] + 1.2) : 0;
    K.posar(vivo(ya ? { x: KX - 0.4 * prog(t, t0, t0 + 0.3) + 0.5 * huyeK, y: KY - 1.2 * huyeK, cara: 'sorpresa', brazos: mezclar(ARRIBA, OIDOS, prog(t, t0 + 0.5, t0 + 0.8)), alto: hop(t, t0 + 0.05, 0.3, 0.42) + (huyeK > 0 && huyeK < 1 ? 0.06 * Math.abs(Math.sin(t * 12 + 1)) : 0), aplastar: settle(t, t0 + 0.03, 0.2) }
      : { x: KX, y: KY, cara: 'sorpresa', brazos: mezclar(ARRIBA, TAPA, 0.5 + 0.5 * Math.sin(t * 9)), alto: 0.09 * Math.abs(Math.sin(t * 7)), ladeo: 5 * Math.sin(t * 9) }, t, 0));
  } else if (fase === 'previa') {
    apagaTecho();
    const arde = t > IGN, kf = arde ? 0.85 * back(lin(t, IGN, IGN + 0.3)) * (1 + 0.1 * Math.sin(t * 7)) : 0; fuegoPan(t, kf);
    humoPan.forEach((h, i) => { const u = ((t - c[2]) * 0.6 + h.f) % 1; ver(h.m, !arde && t > c[2] + 0.6, PAN.x + 0.12 * Math.sin(u * 6 + i), PAN.y - 0.1, PAN.z + 0.25 + 1.1 * u, 0.16 + 0.3 * u, 0.16 + 0.3 * u, 0.6 * prog(t, c[2] + 0.6, c[3]) * (1 - u)); });
    // el cocinero se va silbando, ve el fuego y vuelve
    if (t < IGN + 0.35) K.posar(vivo(t > IGN + 0.12 ? { x: -2.9, y: 3.0, cara: 'sorpresa', brazos: ARRIBA, alto: hop(t, IGN + 0.12, 0.3, 0.4) } : { ...camina(t, c[2] - 1.5, c[2] - 0.1, KX, -2.9, 3.0), cara: 'sonrisa' }, t, 0));
    else { const llego = t > IGN + 1.0; K.posar(vivo(llego ? { x: KX, y: KY, cara: t > c[4] ? 'triste' : 'sorpresa', brazos: t > c[5] ? 'abierto' : mezclar(ARRIBA, TAPA, 0.5 + 0.5 * Math.sin(t * 8)), alto: 0.06 * Math.abs(Math.sin(t * 7)) }
      : { ...camina(t, IGN + 0.35, IGN + 1.0, -2.9, KX, lerp(3.0, KY, prog(t, IGN + 0.35, IGN + 1.0))), cara: 'sorpresa' }, t, 0)); }
    // el tío: entra, se ríe, señala la pileta, llena el vaso, vuelve y lo tira
    if (t < c[4] - 0.9) T.posar(oculto);
    else if (t < c[5]) { const rie = t > rieT - 0.1 && t < aguaT - 0.5, senala = prog(t, aguaT - 0.4, aguaT - 0.15);
      T.posar(vivo(t < c[4] + 0.3 ? { ...camina(t, c[4] - 0.9, c[4] + 0.3, 4.3, TX + 0.1, TY), cara: 'canchero' }
        : { x: TX + 0.1, y: TY, cara: rie ? 'feliz' : 'canchero', brazos: mezclar(POSES.jarras, POSES.senala, senala), alto: rie ? 0.07 * Math.abs(Math.sin(t * 13)) : 0, ladeo: rie ? 6 * Math.sin(t * 13) : 0, inclina: rie ? -4 : 0 }, rie ? t * 0.3 : t, 2)); }
    else if (t < tiraT - 0.75) { const va = camina(t, c[5], c[5] + 0.45, TX + 0.1, 2.7, TY), llego = t > c[5] + 0.45, br = llego ? ACERCA : null;
      T.posar(vivo({ ...va, cara: 'canchero', ...(br ? { brazos: br } : {}) }, t, 2));
      if (llego) { ponerVaso(T, ACERCA, 1, t > c[5] + 0.75); chorro.visible = true; chorro.scale.x = chorro.scale.y = 1 + 0.2 * Math.sin(t * 30); } }
    else { const vuelve = camina(t, tiraT - 0.75, TH2 - 0.1, 2.7, TX, TY), vuelca = prog(t, TH2, TH2 + 0.18), tb = mezclar(LANZA0, LANZA1, vuelca);
      T.posar(vivo({ ...vuelve, cara: 'canchero', brazos: tb, inclina: -7 * vuelca }, t, 2)); const h = ponerVaso(T, tb, 0, t < TH2 + 0.1, vuelca); aguaVuela(t, TH2 + 0.1, h); }
  } else {                                                                              // 'tapa': lo que sí funciona
    apagaTecho();
    gas = t < GAS; const puesta = t > TAPAT, baja = prog(t, TAPAT - 0.28, TAPAT), fin = t >= c[17];
    fuegoPan(t, puesta ? 0 : 0.9 * (1 + 0.1 * Math.sin(t * 7)) * (1 - 0.9 * prog(t, TAPAT - 0.08, TAPAT)));
    lamidas.forEach((m, i) => llamaEn(m, t, PAN.x + (i ? 0.42 : -0.42), PAN.y - 0.1, PAN.z + 0.1, puesta ? 0.42 * (1 - prog(t, TAPAT + 0.1, ahogaT + 0.5)) * (0.8 + 0.2 * Math.sin(t * 15 + i)) : 0, i * 3));
    humoPan.forEach((h, i) => { const u = ((t - TAPAT) * 0.7 + h.f) % 1; ver(h.m, t > ahogaT && t < c[17] + 0.8, PAN.x + (i % 2 ? 0.4 : -0.4) + 0.1 * Math.sin(u * 6 + i), PAN.y - 0.1, PAN.z + 0.25 + 0.9 * u, 0.14 + 0.25 * u, 0.14 + 0.25 * u, 0.55 * (1 - u) * (1 - prog(t, c[17], c[17] + 0.8))); });
    // el cocinero: corta el gas y pone la tapa
    const alGas = prog(t, GAS - 0.45, GAS - 0.1) * (1 - prog(t, GAS + 0.25, GAS + 0.5)), sube = prog(t, ponT - 0.4, ponT - 0.15);
    let kb = mezclar(mezclar(mezclar(POSES.quieto, ACERCA, alGas), POSES.saludo, sube), POSES.senala, baja);
    if (t > TAPAT + 0.35) kb = mezclar(POSES.senala, fin && t > NUNCA - 0.2 ? POSES.senala : POSES.jarras, prog(t, TAPAT + 0.35, TAPAT + 0.6));
    const sale = prog(t, c[16] - 0.5, c[16] - 0.05) * (1 - prog(t, c[17] - 0.3, c[17] + 0.15));
    K.posar(vivo({ x: KX + 0.1 - 0.75 * sale, y: KY, cara: fin ? (t > NUNCA - 0.2 ? 'serio' : 'canchero') : puesta ? 'sonrisa' : t > GAS ? 'normal' : 'serio', brazos: kb, alto: hop(t, TAPAT + 0.05, 0.12, 0.3), inclina: 5 * alGas + 4 * baja * (1 - prog(t, TAPAT + 0.3, TAPAT + 0.6)) }, t, 0));
    tapa.visible = t > ponT - 0.4;
    if (tapa.visible) { const h = mano(K, POSES.saludo, 1), e = baja * baja * (3 - 2 * baja), kk = popIn(t, ponT - 0.4, END + 9, 0.25);
      tapa.position.set(lerp(h.x + 0.1, PAN.x, e), lerp(h.y - 0.05, PAN.y, e), lerp(h.z + 0.25, PAN.z + 0.175, e) + 0.25 * Math.sin(e * Math.PI)); tapa.rotation.y = lerp(0.9, 0, e); tapa.scale.setScalar(Math.max(kk, 0.001)); }
    // el tío: mira con su vaso; al final lo frenan
    if (!fin) T.posar(oculto);
    else { const llega = t > c[17] + 0.55, no = prog(t, NUNCA - 0.05, NUNCA + 0.2), tb = mezclar(LANZA0, VASO_BAJO, no);
      T.posar(vivo(llega ? { x: 1.6, y: TY, cara: no > 0.5 ? 'triste' : 'canchero', brazos: tb, aplastar: settle(t, NUNCA, 0.1) } : { ...camina(t, c[17] - 0.35, c[17] + 0.55, 3.6, 1.6, TY), cara: 'canchero', brazos: LANZA0 }, t, 2));
      const h = ponerVaso(T, llega ? tb : LANZA0, 0, true); ver(cruz, t > NUNCA - 0.05, h.x, h.y - 0.3, h.z + 0.1, 0.62 * popIn(t, NUNCA - 0.05, END + 9, 0.2)); }
  }
  llamaGas.forEach((m, i) => llamaEn(m, t, PAN.x + (i - 1) * 0.3, PAN.y - 0.34, 1.07, gas ? 0.13 : 0, i * 2));
  marcaPerilla.rotation.y = gas ? 0 : 1.2;
}

function maqueta(t, on) {
  gMaq.visible = on; if (!on) { B.posar(oculto); return; }
  const disparo = t > SHOOT;
  // cuánto levanta el vapor al aceite
  let lift = t < ocupaT ? 0 : lerp(0, 0.5, prog(t, ocupaT, c[10])); if (t > inflaT) lift = lerp(0.5, 0.95, back(lin(t, inflaT, inflaT + 0.3))); if (disparo) lift *= 1 - prog(t, SHOOT, SHOOT + 0.25);
  const oilH = disparo ? lerp(OILH, 0.14, prog(t, SHOOT, SHOOT + 0.2)) : OILH, oilTop = ZA + lift + oilH;
  oil.scale.z = oilH; oil.position.set(PX, 1.2, ZA + lift + oilH / 2);
  llamaHorn.forEach((f, i) => llamaEn(f.m, t, PX + f.x, 0.6, 1.04, 0.36, i * 2));
  llamaOil.forEach(f => llamaEn(f.m, t, PX + f.x, 1.2, oilTop - 0.03, f.k * (1 + 0.1 * Math.sin(t * 6 + f.f)) * (disparo ? 1.5 : 1), f.f));
  brasaMat.opacity = t > c[7] ? 0.55 + 0.45 * Math.sin(t * 9) ** 2 : 0.25;
  const k100 = popIn(t, calienteT - 0.15, c[9] - 0.05, 0.25); cartel100.visible = placa100.visible = k100 > 0.01; cartel100.scale.setScalar(Math.max(k100, 0.001)); placa100.scale.set(Math.max(k100, 0.001), 1, Math.max(k100, 0.001));
  // el agua: cae, atraviesa el aceite y queda en el fondo; después se vuelve vapor
  const cae = prog(t, c[6] - 0.1, c[6] + 0.4), hunde = prog(t, hundeT - 0.1, hundeT + 0.7), zAgua = lerp(lerp(4.6, ZA + OILH + 0.1, cae * cae), ZA + 0.2, hunde);
  const queda = 1 - prog(t, vaporT - 0.05, vaporT + 0.3);
  AGUA_B.forEach((g, i) => { g.m.visible = queda > 0.01; g.m.position.set(PX + 0.15 + g.dx + 0.02 * Math.sin(t * 5 + i), 0.66, zAgua + g.dz * (1 - 0.5 * hunde) + 0.015 * Math.sin(t * 6 + i * 2)); g.m.scale.setScalar(Math.max(queda, 0.001)); });
  const hayVapor = t > vaporT - 0.05 && !disparo;
  burbujitas.forEach((b, i) => { const u = ((t - vaporT) * 1.6 + b.f) % 1; b.m.visible = hayVapor && t < ocupaT + 0.4; b.m.position.set(PX + 0.15 + b.x * (0.4 + u), 0.62, ZA + 0.1 + 0.3 * u); b.m.scale.setScalar(0.6 + 0.9 * u); });
  const lb = Math.max(lift, 0.16 * prog(t, instT - 0.1, instT + 0.2)); burbuja.visible = hayVapor && lb > 0.01;
  burbuja.position.set(PX + 0.1, 0.72, ZA + lb / 2); burbuja.scale.set(Math.min(1.36, 0.25 + lb * 1.9), 0.05, Math.max(lb / 2, 0.001) * (1 + 0.04 * Math.sin(t * 14)));
  const k17 = hayVapor ? popIn(t, milT - 0.05, SHOOT, 0.25) : 0; cartel1700.visible = k17 > 0.01; cartel1700.position.set(PX + 0.1, 0.6, ZA + lb / 2); cartel1700.scale.setScalar(Math.max(k17 * Math.min(1, lb / 0.5 + 0.35), 0.001));
  vaporPuf.forEach((p, i) => { const u = (t - SHOOT) / 0.7; ver(p.m, u > 0 && u < 1, PX + Math.cos(p.a) * 1.6 * u, 0.6, ZA + 0.5 + Math.abs(Math.sin(p.a)) * 1.6 * u, 0.5 + 0.9 * u, 0.5 + 0.9 * u, 0.8 * (1 - u)); });
  // las gotitas: salen disparadas, quedan casi suspendidas (cámara lenta) y se prenden
  for (let i = 0; i < NG; i++) { const g = GOT[i], dt = t - SHOOT - g.d, tau = dt < 0.75 ? dt : 0.75 + (dt - 0.75) * 0.1;
    p4.set(PX + g.x + g.vx * Math.max(tau, 0), g.y, RIM - 0.3 + g.vz * Math.max(tau, 0) - 3 * Math.max(tau, 0) ** 2); s4.setScalar(dt > 0 ? g.s * (1 + 0.5 * prog(t, c[12] - 0.2, c[12] + 0.3)) : 0.0001); gotitas.setMatrixAt(i, m4.compose(p4, q4, s4)); }
  gotitas.instanceMatrix.needsUpdate = true;
  llamaGot.forEach((l, j) => { gotitas.getMatrixAt(l.i, m4); p4.setFromMatrixPosition(m4); const t0 = PR + l.d * 0.55; llamaEn(l.m, t, p4.x, p4.y - 0.1, p4.z - 0.05, t > t0 ? 0.72 * back(lin(t, t0, t0 + 0.2)) : 0, j); });
  aroGot.forEach((a, j) => { gotitas.getMatrixAt(a.i, m4); p4.setFromMatrixPosition(m4); ver(a.m, t > rodeT - 0.05 + j * 0.05 && t < c[13], p4.x, p4.y - 0.12, p4.z, 0.5 * back(lin(t, rodeT - 0.05 + j * 0.05, rodeT + 0.25 + j * 0.05))); a.m.material.rotation = t * 0.8 + j; });
  // el bombero
  const conGlobo = t > globoT - 0.2 && !disparo, sube = prog(t, globoT - 0.2, globoT + 0.1);
  const bb = disparo ? ARRIBA : conGlobo ? mezclar(SENALA_IZQ, SALUDO_IZQ, sube) : t > c[9] ? ENCOGE : mezclar(POSES.jarras, SENALA_IZQ, prog(t, c[6] + 0.3, c[6] + 0.6));
  if (t >= c[12]) B.posar(oculto); else B.posar(vivo({ x: BXP, y: 0.9, cara: disparo ? 'sorpresa' : conGlobo ? 'sonrisa' : t > c[9] ? 'sorpresa' : t > c[7] ? 'serio' : 'normal', brazos: bb, alto: hop(t, SHOOT + 0.02, 0.3, 0.4) + hop(t, c[9] + 0.05, 0.12, 0.3), aplastar: settle(t, SHOOT, 0.15) }, t, 4));
  globo.visible = hiloGlobo.visible = conGlobo;
  if (conGlobo) { const h = mano(B, bb, 0), r = lerp(0.16, 0.5, back(lin(t, inflaT - 0.02, inflaT + 0.3))) * popIn(t, globoT - 0.2, END, 0.2);
    globo.position.set(h.x - 0.05, h.y, h.z + 0.25 + r * 1.15); globo.scale.set(r, r * 0.9, r * 1.12); hiloGlobo.position.set(h.x - 0.03, h.y, h.z + 0.14); hiloGlobo.scale.z = 0.25; }
}

k.run(t => {
  const x = camera.position.x;
  cocina(t, Math.abs(x) < 30); maqueta(t, Math.abs(x - BX) < 30);
});
