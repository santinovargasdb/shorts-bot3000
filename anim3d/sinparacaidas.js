// "Saltó SIN paracaídas desde 5.500 metros… y lo acusaron de espía" (Nicholas Alkemade, 1944). Look fondo 3D + personajes 2D.
// Coordenadas de Blender: x derecha, y hacia el fondo, z arriba. Decorados, lado a lado en x:
//   CIELO (0): el bombardero en llamas y la caída.          OFICINA (60): el interrogatorio y el certificado.
//   FUSELAJE (-60): adentro del avión (torreta, paracaídas, salida).   BOSQUE (120): la nieve y los abetos.
//   RESTOS (180): el avión caído, con el paracaídas quemado en su lugar.
import * as THREE from 'three';
import { montar, rad, POSES, PIERNAS, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, back, popIn, hop, settle, vivo, camina, habla, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ, SOPLA } from '/lib/look2d_kit.js';

const k = await montar('sinparacaidas');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(11), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const OX = 60, FX = -60, BX = 120, RX = 180, AL = 240;         // AL = altura (ficticia) del avión en el decorado del cielo

// ---------- tiempos ----------
const sinT = at('sin', c[0]);
const rioT = at('rio', c[1]), espiaT = at('espia', c[1]);
const atacaT = at('ataca', c[2]), prendeT = at('prende', c[2]);
const artT = at('artillero', c[3]), para4T = at('paracaidas', c[3]), guardT = at('guardado', c[3]);
const peroT = at('pero', c[4]), ardeT = at('ardiendo', c[4]);
const quemT = at('quemarse', c[5]), saltarT = at('saltar', c[5]), saltaT = at('salta', saltarT + 0.3);
const dosT = at('doscientos', c[6]), desmT = at('desmaya', c[6]);
const abreT = at('abre', c[7]), tiradoT = at('tirado', c[7]), abetosT = at('abetos', c[7]);
const brazosT = at('brazos', c[8]), piernasT = at('piernas', c[8]), rodT = at('rodilla', c[8]);
const ramasT = at('ramas', c[9]), unaT = at('una', c[9]), medioT = at('medio', c[9]), colchT = at('colchon', c[9]);
const frioT = at('frio', c[10]), soplaT = at('sopla', c[10]), captT = at('capturan', c[10]);
const escT = at('escondio', c[11]), espia2T = at('espia', c[11]);
const pideT = at('pide', c[12]), busqT = at('busquen', c[12]), lugarT = at('lugar', c[12]);
const restosT = at('restos', c[13]), ahiT = at('ahi', c[13]), quemadoT = at('quemado', c[13]), abrirT = at('abrir', c[13]);
const rieT = at('rie', c[14]);
const captoresT = at('captores', c[15]), certT = at('certificado', c[15]);
const deciaT = at('decia', c[16]), verdadT = at('verdad', c[16]);

// ---------- materiales ----------
const [pisoOf, muroOf] = await Promise.all([L.pbr('brown_planks_05', 0.4, [1.15, 1.0, 0.85]), L.pbr('beige_wall_001', 0.25, [0.80, 0.86, 0.78])]);
const muroT = toon([0.66, 0.72, 0.60], 0.8);
await L.cargarPiezas();
await Promise.all([L.cargarPiezas([0, 1, 2, 3, 4, 5, 6, 7].map(i => `bufanda_amarilla_viento_f${i}`)), L.cargarObjetos(['wooden_crate_01', 'old_military_crate', 'Barrel_01'])]);
const verdeAv = toon([0.24, 0.31, 0.19], 0.7), verdeAv2 = toon([0.30, 0.37, 0.22], 0.7), oscuro = toon([0.10, 0.11, 0.12], 0.7), panza = toon([0.07, 0.07, 0.08], 0.8);
const vidrioAv = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.62, 0.84, 0.98), transparent: true, opacity: 0.55, depthWrite: false });
const paredAv = toon([0.27, 0.38, 0.28], 0.78), costilla = toon([0.38, 0.50, 0.37], 0.8), pisoAv = toon([0.22, 0.25, 0.25], 0.8), metal = toon([0.62, 0.65, 0.68], 0.75);
const lona = toon([0.86, 0.76, 0.50], 0.78), correa = toon([0.30, 0.22, 0.14], 0.8), rojo = toon([0.90, 0.16, 0.12], 0.8), quemado = toon([0.13, 0.11, 0.10], 0.8);
const cieloPlano = plano([0.50, 0.76, 1.0]), blanco = toon([1, 1, 1], 0.86), nieveMat = toon([0.84, 0.90, 0.98], 0.9), nieveT = toon([0.97, 0.98, 1.0], 0.84);
const verdeAb = [toon([0.10, 0.36, 0.22], 0.62), toon([0.14, 0.44, 0.26], 0.62)], troncoM = toon([0.36, 0.23, 0.13], 0.65), madera = toon([0.52, 0.33, 0.17], 0.7);
const papel = toon([0.98, 0.96, 0.90], 0.9), amarillo = toon([0.98, 0.80, 0.12], 0.8);

const { bolaTex, llamaTex, chispaTex, aroTex, cruzTex, figura, ver, llamaEn, manoMundo } = efectos(L);
const esfera = (mat, loc, r, padre, esc = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat); m.position.set(...loc); m.scale.set(...esc); m.castShadow = true; padre.add(m); return m; };
const disco = (mat, loc, r, padre) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28).rotateX(Math.PI / 2), mat); m.position.set(...loc); padre.add(m); return m; };
const conoGeo = (r, h) => new THREE.ConeGeometry(r, h, 10).rotateX(Math.PI / 2);
function abeto(x, y, h, padre) {
  cil(0.13 + h * 0.012, h * 0.26, [x, y, h * 0.13], troncoM, 8, padre);
  for (let i = 0; i < 4; i++) { const r = h * 0.25 * (1 - i * 0.2), hh = h * 0.36, z = h * 0.15 + i * h * 0.2;
    const m = new THREE.Mesh(conoGeo(r, hh), verdeAb[i % 2]); m.position.set(x, y, z + hh / 2); m.castShadow = true; padre.add(m);
    const s = new THREE.Mesh(conoGeo(r * 0.56, hh * 0.5), nieveT); s.position.set(x, y, z + hh * 0.76); padre.add(s); }
}
function monticulos(cx, padre, n = 26) { for (let i = 0; i < n; i++) esfera(nieveT, [cx + entre(-9, 9), entre(-3, 9), -0.05], entre(0.5, 1.3), padre, [1, 1, 0.3]).castShadow = false; }

// ============================== CIELO: el bombardero en llamas ==============================
const gCielo = en(new THREE.Group()); mundo.add(gCielo);
caja([3000, 3000, 0.2], [0, 800, -0.1], toon([0.36, 0.52, 0.58], 0.9));
for (let i = 0; i < 40; i++) { const m = disco(plano([0.16, 0.36, 0.26]), [entre(-500, 500), entre(60, 900), 0.3], entre(25, 70), gCielo); m.rotation.x = -Math.PI / 2; m.scale.y = 0.6; }
const avion = new THREE.Group(); gCielo.add(avion);
{ const f = cil(1.2, 19, [0, 0, 0], verdeAv, 20, avion); f.rotation.y = Math.PI / 2;
  esfera(verdeAv, [9.4, 0, 0], 1.2, avion, [1.5, 1, 1]); esfera(vidrioAv, [10.6, 0, -0.1], 0.75, avion);
  esfera(vidrioAv, [-9.9, 0, 0.1], 0.95, avion); esfera(vidrioAv, [-2.2, 0, 1.15], 0.62, avion);
  caja([3.0, 1.3, 0.8], [5.6, 0, 1.2], vidrioAv, [0, 0, 0], avion);
  caja([4.2, 30, 0.4], [2.4, 0, -0.35], verdeAv2, [0, 0, 0], avion);
  caja([2.4, 9.6, 0.25], [-8.6, 0, 0.55], verdeAv2, [0, 0, 0], avion);
  for (const s of [-1, 1]) { const al = caja([2.7, 0.22, 3.1], [-8.9, s * 4.8, 1.0], verdeAv, [0, 0, 0], avion);
    for (const [j, col] of [[0, [0.85, 0.12, 0.12]], [1, [0.95, 0.95, 0.95]], [2, [0.10, 0.22, 0.60]]]) caja([0.32, 0.02, 1.0], [-0.5 + j * 0.33, -0.125, 0.3], plano(col), [0, 0, 0], al); }
  for (const [r, col, d] of [[0.72, [0.10, 0.22, 0.60], 0], [0.46, [0.95, 0.95, 0.95], 0.01], [0.2, [0.85, 0.12, 0.12], 0.02]]) disco(plano(col), [-4.2, -1.215 - d, 0.1], r, avion);
  texto('A4', 0.75, '#b9b9b0', { padre: avion }).position.set(-6.3, -1.2, 0.1); texto('K', 0.75, '#b9b9b0', { padre: avion }).position.set(-2.5, -1.2, 0.1);
}
const helices = [-8.6, -4.2, 4.2, 8.6].map(y => { const m = cil(0.62, 3.6, [4.3, y, -0.5], oscuro, 14, avion); m.rotation.y = Math.PI / 2;
  const h = new THREE.Group(); h.position.set(6.2, y, -0.5); avion.add(h); for (let i = 0; i < 3; i++) { const p = new THREE.Group(); p.rotation.x = i * 2.094; h.add(p); caja([0.07, 0.24, 1.8], [0, 0, 0.9], oscuro, [0, 0, 0], p); } return h; });
const nubes = Array.from({ length: 22 }, (_, i) => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, f = entre(0, 9);
  for (let j = 0; j < p.count; j++) { const v = new THREE.Vector3().fromBufferAttribute(p, j); v.multiplyScalar(1 + 0.2 * Math.sin(v.x * 3.1 + f) * Math.cos(v.y * 2.7 + f)); p.setXYZ(j, v.x, v.y, v.z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, blanco); m.scale.set(entre(5, 10), entre(4, 7), entre(1.6, 3)); gCielo.add(m);
  m.userData = { x: entre(-45, 45), y: entre(26, 110), z: entre(-45, 45), f }; return m; });
const fuegoAv = [[2.6, -4.2, 0.0, 4.2], [2.2, -8.6, 0.0, 3.2], [0.4, -1.0, 0.9, 3.6], [-2.5, -0.6, 1.0, 2.6], [3.0, -6.4, 0.0, 2.4], [-5.0, -0.4, 1.0, 2.0]].map(([x, y, z, s], i) => ({ m: figura(llamaTex), x, y, z, s, f: i * 1.7 }));
const humoAv = Array.from({ length: 16 }, (_, i) => ({ m: figura(bolaTex, [0.14, 0.13, 0.15]), f: i / 16, d: entre(-1, 1), y: [-4.2, -8.6, -1][i % 3] }));
const rayas = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })); gCielo.add(m); m.userData = { x: entre(-2.6, 2.6), y: entre(-1.5, 3), f: entre(0, 1), l: entre(1.2, 2.6) }; return m; });
const AX = -13, AY = 11, AZ = AL - 2;                                       // dónde "flota" el que cae (el mundo pasa hacia arriba)
const flecha = new THREE.Group(); gCielo.add(flecha);
caja([0.07, 0.07, 3.2], [0, 0, -1.6], amarillo, [0, 0, 0], flecha); { const p = new THREE.Mesh(conoGeo(0.22, 0.5).rotateX(Math.PI), amarillo); p.position.set(0, 0, -3.4); flecha.add(p); }
texto('5.500 m', 0.34, '#ffd23a', { padre: flecha }).position.set(1.08, 0, -1.2);
const velo200 = texto('200 km/h', 0.26, '#1e1428', { padre: gCielo });

// ============================== FUSELAJE: adentro del avión ==============================
const gFus = en(new THREE.Group()); mundo.add(gFus);
caja([14, 11, 0.15], [FX + 2, -2.8, -0.075], pisoAv); caja([14, 0.2, 2.8], [FX + 2, 2.6, 1.4], paredAv); caja([14, 11, 0.15], [FX + 2, -2.8, 2.86], paredAv);
caja([0.2, 11, 2.8], [FX - 3.7, -2.8, 1.4], paredAv);
for (let x = FX - 3.2; x < FX + 9; x += 1.05) { caja([0.1, 0.14, 2.8], [x, 2.45, 1.4], costilla); caja([0.1, 11, 0.12], [x, -2.8, 2.74], costilla); }
for (const z of [0.45, 2.45]) caja([14, 0.1, 0.07], [FX + 2, 2.46, z], costilla);
caja([14, 0.5, 0.5], [FX + 2, 2.35, 2.62], paredAv, [rad(45), 0, 0]);
for (const x of [FX + 3.3, FX + 5.4]) { caja([0.86, 0.05, 0.5], [x, 2.47, 1.75], cieloPlano); caja([0.98, 0.04, 0.62], [x, 2.485, 1.75], oscuro); }
// la torreta de cola: burbuja de vidrio con el asiento y las ametralladoras
esfera(vidrioAv, [FX - 3.6, 2.1, 1.35], 0.9, gFus).castShadow = false; caja([0.5, 0.5, 0.5], [FX - 3.2, 2.1, 0.5], oscuro); caja([0.12, 0.5, 0.7], [FX - 3.45, 2.1, 1.0], oscuro);
for (const dy of [-0.22, 0.22]) { const g = cil(0.045, 1.0, [FX - 3.2, 2.1 + dy, 1.5], oscuro, 8); g.rotation.y = Math.PI / 2; }
// la salida
const SAL = V(FX - 1.35, 2.47, 1.02);
caja([1.06, 0.05, 1.86], [SAL.x, 2.485, SAL.z], oscuro); caja([0.9, 0.05, 1.7], [SAL.x, 2.475, SAL.z], cieloPlano);
const puerta = caja([0.9, 0.06, 1.7], [SAL.x, 2.45, SAL.z], toon([0.50, 0.56, 0.44], 0.8)); caja([0.2, 0.03, 0.06], [0.25, -0.04, 0], oscuro, [0, 0, 0], puerta);
texto('SALIDA', 0.13, '#f2e9c8').position.set(SAL.x, 2.36, 2.12);
// el paracaídas en su estante
const PAR = V(FX + 1.15, 2.22, 1.36);
function estante(g, o, conLetrero = true) {
  caja([1.05, 0.46, 0.06], [o.x, o.y, o.z - 0.31], metal, [0, 0, 0], g); for (const s of [-1, 1]) caja([0.06, 0.46, 0.75], [o.x + s * 0.52, o.y, o.z + 0.04], metal, [0, 0, 0], g);
  if (conLetrero) texto('PARACAÍDAS', 0.14, '#f2e9c8', { padre: g }).position.set(o.x, o.y + 0.12, o.z + 0.72);
}
function bulto(g, o, mat, mcorrea) { const b = new THREE.Group(); b.position.copy(o); g.add(b);
  caja([0.78, 0.32, 0.5], [0, 0, 0], mat, [0, 0, 0], b); esfera(mat, [0, -0.1, 0], 0.3, b, [1.15, 0.5, 0.75]);
  for (const s of [-1, 1]) caja([0.07, 0.36, 0.52], [s * 0.2, -0.01, 0], mcorrea, [0, 0, 0], b); caja([0.8, 0.36, 0.06], [0, -0.01, 0.02], mcorrea, [0, 0, 0], b);
  caja([0.17, 0.05, 0.07], [0.27, -0.2, 0.13], rojo, [0, 0, 0], b); return b; }
estante(gFus, PAR); const bultoSano = bulto(gFus, PAR, lona, correa), bultoQuemado = bulto(gFus, PAR, quemado, oscuro);
traer('old_military_crate', [FX + 3.0, 1.9, 0], 0.2); traer('wooden_crate_01', [FX - 0.2, 2.0, 0], 0.1, 0.7);
const fuegoFus = Array.from({ length: 13 }, (_, i) => ({ m: figura(llamaTex), x: FX + 3.0 + (i % 7) * 0.55 + entre(-0.2, 0.2), y: entre(0.7, 2.2), k: entre(1.3, 2.5), f: entre(0, 9), d: i * 0.05 }));
const fuegoBulto = [figura(llamaTex), figura(llamaTex), figura(llamaTex)], humoFus = Array.from({ length: 8 }, () => ({ m: figura(bolaTex, [0.2, 0.19, 0.2]), f: entre(0, 1), x: entre(0, 5) }));
const balas = Array.from({ length: 7 }, (_, i) => ({ m: figura(chispaTex), x: FX + 1.9 + i * 0.55, z: entre(0.9, 2.3), d: i * 0.07 }));
const agujeros = balas.map(b => { const m = disco(cieloPlano, [b.x, 2.48, b.z], 0.07, gFus); return m; });

// ============================== OFICINA: el interrogatorio ==============================
const gOfi = en(new THREE.Group()); mundo.add(gOfi);
caja([13, 13, 0.2], [OX, 0, -0.1], pisoOf);
const paredO = (x0, x1, z0, z1) => caja([x1 - x0, 0.5, z1 - z0], [OX + (x0 + x1) / 2, 5.5, (z0 + z1) / 2], muroT);
paredO(-6.5, 6.5, 0, 1.5); paredO(-6.5, 6.5, 3.9, 5.4); for (const [x0, x1] of [[-6.5, -4.6], [-2.6, 2.6], [4.6, 6.5]]) paredO(x0, x1, 1.5, 3.9);
for (const cx of [-3.6, 3.6]) { caja([0.08, 0.2, 2.4], [OX + cx, 5.5, 2.7], oscuro); caja([2.0, 0.2, 0.08], [OX + cx, 5.5, 2.7], oscuro); caja([2.3, 0.7, 0.1], [OX + cx, 5.4, 1.5], madera); }
caja([0.5, 13, 5.4], [OX - 6.5, 0, 2.7], muroT); caja([0.5, 13, 5.4], [OX + 6.5, 0, 2.7], muroT); caja([13.5, 13, 0.3], [OX, 0, 5.55], madera);
caja([13, 0.12, 0.28], [OX, 5.2, 0.14], madera);
// escritorio, lámpara, papeles, fichero, mapa
const ESC = V(OX + 2.0, 3.3, 0.9);
caja([2.3, 1.05, 0.09], [ESC.x, ESC.y, ESC.z], madera); caja([2.1, 0.9, 0.86], [ESC.x, ESC.y + 0.02, 0.43], toon([0.42, 0.26, 0.13], 0.7));
for (const dx of [-0.6, 0.45]) caja([0.5, 0.03, 0.18], [ESC.x + dx, ESC.y - 0.46, 0.6], toon([0.30, 0.18, 0.09], 0.7));
cil(0.13, 0.04, [ESC.x + 0.8, ESC.y, 0.97], oscuro, 14); cil(0.025, 0.42, [ESC.x + 0.8, ESC.y, 1.18], oscuro, 8);
{ const p = new THREE.Mesh(conoGeo(0.24, 0.26), toon([0.12, 0.45, 0.30], 0.7)); p.position.set(ESC.x + 0.8, ESC.y, 1.45); gOfi.add(p); }
for (const [dx, g] of [[-0.6, 0.2], [-0.25, -0.15]]) caja([0.3, 0.42, 0.012], [ESC.x + dx, ESC.y - 0.1, 0.952], papel, [0, 0, g]);
caja([1.1, 0.6, 1.9], [OX - 5.2, 4.9, 0.95], toon([0.36, 0.42, 0.40], 0.75)); for (const z of [0.4, 0.95, 1.5]) { caja([0.95, 0.04, 0.44], [OX - 5.2, 4.58, z], toon([0.44, 0.50, 0.48], 0.8)); caja([0.3, 0.05, 0.05], [OX - 5.2, 4.55, z], oscuro); }
const MAPA = V(OX - 0.2, 5.2, 2.75);
caja([2.9, 0.08, 1.9], [MAPA.x, MAPA.y, MAPA.z], madera); caja([2.7, 0.06, 1.7], [MAPA.x, MAPA.y - 0.03, MAPA.z], toon([0.90, 0.86, 0.70], 0.9));
for (const [dx, dz, w, h, col] of [[-0.6, 0.3, 1.1, 0.7, [0.62, 0.74, 0.50]], [0.55, -0.25, 1.2, 0.8, [0.70, 0.78, 0.52]], [0.2, 0.5, 0.9, 0.4, [0.58, 0.70, 0.48]]]) caja([w, 0.02, h], [MAPA.x + dx, MAPA.y - 0.07, MAPA.z + dz], plano(col));
for (const [dx, dz, w, g] of [[-0.3, 0, 2.3, 0.2], [0.5, 0.2, 1.4, -0.5]]) caja([w, 0.02, 0.045], [MAPA.x + dx, MAPA.y - 0.085, MAPA.z + dz], plano([0.30, 0.52, 0.80]), [0, g, 0]);
const CRUZM = V(MAPA.x + 0.55, MAPA.y - 0.14, MAPA.z - 0.2), cruzMapa = figura(cruzTex);
const rotAvion = texto('AVIÓN', 0.1, '#b5231d', { padre: gOfi }); rotAvion.position.set(CRUZM.x, CRUZM.y + 0.02, CRUZM.z - 0.36);
cable([OX - 0.5, 1.5, 5.4], [OX - 0.5, 1.5, 4.25], 0); { const p = new THREE.Mesh(conoGeo(0.42, 0.3), toon([0.12, 0.45, 0.30], 0.7)); p.position.set(OX - 0.5, 1.5, 4.2); gOfi.add(p); }
traer('wooden_crate_01', [OX + 5.2, 4.4, 0], 0.3); traer('old_military_crate', [OX + 5.0, 2.6, 0], 1.3);
// el certificado
const cert = new THREE.Group(); gOfi.add(cert);
caja([0.74, 0.02, 0.96], [0, 0, 0], papel, [0, 0, 0], cert); caja([0.8, 0.015, 1.02], [0, 0.012, 0], oscuro, [0, 0, 0], cert);
texto('CERTIFICADO', 0.062, '#1e1428', { padre: cert }).position.set(0, -0.02, 0.32);
texto('5.500 m', 0.13, '#b5231d', { padre: cert }).position.set(0, -0.02, 0.1);
texto('SIN PARACAÍDAS', 0.05, '#1e1428', { padre: cert }).position.set(0, -0.02, -0.1);
for (const z of [-0.24, -0.31]) caja([0.5, 0.01, 0.012], [-0.05, -0.014, z], oscuro, [0, 0, 0], cert);
{ const s = new THREE.Mesh(new THREE.RingGeometry(0.075, 0.1, 24).rotateX(Math.PI / 2), plano([0.75, 0.10, 0.10])); s.position.set(0.22, -0.02, -0.33); cert.add(s); }
const signo = texto('?', 0.5, '#ffd23a', { padre: gOfi }), brillo = figura(chispaTex);

// ============================== BOSQUE: la nieve y los abetos ==============================
const gBos = en(new THREE.Group()); mundo.add(gBos);
caja([70, 70, 0.2], [BX, 12, -0.1], nieveMat); monticulos(BX, gBos);
const ARB = V(BX + 1.7, 2.8, 0);                                                         // el abeto que lo frenó
abeto(ARB.x, ARB.y, 9.5, gBos);
for (const [x, y, h] of [[-4.2, 3.4, 6.5], [4.4, 4.2, 7.5], [-2.2, 7.5, 9], [2.6, 8.5, 10], [-6.5, 7, 8], [7, 8, 9], [-8.5, 3, 6], [8.6, 2.6, 6.5], [-4.5, 12, 11], [0.5, 13, 12], [5, 13, 11], [-9.5, 11, 10], [10, 12, 10],
  [-7, 16, 12], [-1.5, 18, 13], [3.5, 18, 12], [8, 17, 12], [-12, 7, 9], [12.5, 7, 9], [-11.5, 17, 12], [12, 19, 13]]) abeto(BX + x, y + entre(-0.4, 0.4), h * entre(0.9, 1.1), gBos);
const HOYO = V(BX - 0.2, 0.9, 0);                                                        // donde quedó tirado
for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; esfera(nieveT, [HOYO.x + 1.35 * Math.cos(a), HOYO.y + 0.75 * Math.sin(a) + 0.2, 0], entre(0.22, 0.36), gBos, [1, 1, 0.6]).castShadow = false; }
for (const [dx, dy, g] of [[-1.5, -0.5, 0.4], [1.3, -0.7, -0.3], [0.5, 1.2, 1.2], [-0.9, 1.0, 2.0]]) { const r = cil(0.045, 0.9, [HOYO.x + dx, HOYO.y + dy, 0.1], troncoM, 6); r.rotation.y = Math.PI / 2; r.rotation.z = g;
  const h = new THREE.Mesh(conoGeo(0.2, 0.5), verdeAb[0]); h.position.set(HOYO.x + dx + 0.3 * Math.cos(g), HOYO.y + dy + 0.3 * Math.sin(g), 0.2); h.rotation.x = 1.2; h.rotation.z = g; gBos.add(h); }
// la regla clavada en la nieve
const REG = V(BX - 1.9, 0.3, 0), regla = new THREE.Group(); regla.position.copy(REG); gBos.add(regla);
caja([0.11, 0.04, 0.95], [0, 0, 0.42], amarillo, [0, 0, 0], regla); for (let i = 0; i < 9; i++) caja([i % 2 ? 0.05 : 0.08, 0.02, 0.014], [-0.015, -0.025, 0.06 + i * 0.1], oscuro, [0, 0, 0], regla);
texto('46 cm', 0.2, '#1e1428', { padre: regla }).position.set(0.8, -0.03, 1.2);
const ramitas = Array.from({ length: 20 }, (_, i) => { const m = new THREE.Mesh(conoGeo(0.16, 0.42), verdeAb[i % 2]); gBos.add(m); m.userData = { n: i % 4, vx: entre(-2.6, 2.6), vz: entre(0.5, 3), w: entre(-8, 8), f: entre(0, 6) }; return m; });
const crac = [0, 1, 2, 3].map(() => figura(chispaTex)), pufNieve = Array.from({ length: 14 }, (_, i) => ({ m: figura(bolaTex, [1.6, 1.6, 1.7]), a: i * 0.45, v: entre(0.8, 2.2) }));
const dolor = figura(chispaTex, [1.0, 0.35, 0.3]), aros = [0, 1, 2].map(() => figura(aroTex, [1, 1, 1])), silbato = esfera(metal, [0, 0, 0], 0.05, gBos);
const zetas = [0, 1, 2].map(i => texto('z', 0.16 + i * 0.05, '#ffffff', { padre: gBos }));

// ============================== RESTOS del avión ==============================
const gRes = en(new THREE.Group()); mundo.add(gRes);
caja([70, 70, 0.2], [RX, 12, -0.1], nieveMat); monticulos(RX, gRes, 18);
for (const [x, y, h] of [[-6.5, 8, 8], [-3, 10, 10], [1.5, 11, 11], [6, 9.5, 9], [9.5, 8, 8], [-10, 10, 9], [-5, 15, 12], [3.5, 16, 12], [9, 15, 11], [-12.5, 15, 11], [13, 13, 10], [-8.2, 3.6, 4.5], [8.4, 3.2, 5]]) abeto(RX + x, y, h * entre(0.9, 1.1), gRes);
const gW = new THREE.Group(); gW.position.set(RX + 0.8, 3.7, 0); gW.rotation.y = rad(-5); gRes.add(gW);
caja([4.6, 0.2, 2.5], [0, 0, 1.25], paredAv, [0, 0, 0], gW); caja([4.6, 2.2, 0.14], [0, -1.0, 0.05], pisoAv, [0, 0, 0], gW);
for (let x = -2.1; x < 2.3; x += 1.05) caja([0.1, 0.14, 2.5], [x, -0.14, 1.25], costilla, [0, 0, 0], gW);
for (const z of [0.45, 2.3]) caja([4.6, 0.1, 0.07], [0, -0.14, z], costilla, [0, 0, 0], gW);
for (const [x, z, w, h, g] of [[-2.3, 2.3, 0.7, 0.9, 0.5], [2.35, 2.2, 0.8, 1.0, -0.6], [-2.4, 0.9, 0.5, 0.8, 0.2], [2.4, 0.7, 0.5, 0.9, -0.3], [0.9, 2.6, 0.9, 0.5, 0.2]]) caja([w, 0.24, h], [x, 0, z], quemado, [0, g, 0], gW);
const PARR = V(0.1, -0.38, 1.3); estante(gW, PARR); const bultoRestos = bulto(gW, PARR, quemado, oscuro);
for (const [dx, dz, r] of [[-1.0, 0.1, 0.4], [1.0, -0.3, 0.36]]) disco(plano([0.10, 0.09, 0.09]), [PARR.x + dx, -0.115, PARR.z + dz], r, gW);
{ const al = caja([2.7, 0.22, 3.1], [RX - 3.4, 5.4, 1.2], verdeAv, [0, rad(14), rad(20)]); for (const [j, col] of [[0, [0.85, 0.12, 0.12]], [1, [0.95, 0.95, 0.95]], [2, [0.10, 0.22, 0.60]]]) caja([0.32, 0.02, 1.0], [-0.5 + j * 0.33, -0.125, 0.3], plano(col), [0, 0, 0], al);
  const ala = caja([4.5, 0.4, 7], [RX + 5.6, 6.0, 2.4], verdeAv2, [rad(8), rad(-22), rad(-12)]);
  for (const [r, col, d] of [[0.9, [0.10, 0.22, 0.60], 0], [0.36, [0.85, 0.12, 0.12], 0.01]]) disco(plano(col), [0, -0.21 - d, 1.4], r, ala);
  const mo = cil(0.6, 2.6, [RX + 3.9, 2.6, 0.45], oscuro, 14); mo.rotation.y = Math.PI / 2; mo.rotation.z = 0.5;
  for (const [x, y, s, g] of [[-2.6, 1.6, 0.5, 0.4], [3.1, 0.9, 0.4, 1.1], [-1.2, 0.2, 0.3, 2.0], [2.2, -0.4, 0.35, 0.3], [-3.6, 0.4, 0.45, 1.5]]) caja([s * 1.6, s, 0.1], [RX + x, y, 0.08], verdeAv, [0.2, 0.15, g]); }
const humoRes = Array.from({ length: 12 }, (_, i) => ({ m: figura(bolaTex, [0.2, 0.19, 0.21]), x: RX + [-3.2, 3.9, 5.6][i % 3], y: [5.4, 2.8, 6][i % 3], f: i / 12 }));
const llamaRes = [figura(llamaTex), figura(llamaTex)], brilloRes = figura(chispaTex);
en(null);
// la nieve que cae (bosque y restos)
const NN = 260, nGeo = new THREE.BufferGeometry(), nPos = new Float32Array(NN * 3), COPOS = Array.from({ length: NN }, () => ({ x: entre(-9, 9), y: entre(-4, 12), z: entre(0, 9), v: entre(0.5, 1.1), f: entre(0, 9) }));
nGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
const copos = new THREE.Points(nGeo, new THREE.PointsMaterial({ size: 0.09, map: bolaTex, transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.95 })); copos.frustumCulled = false; mundo.add(copos);

// ============================== personajes ==============================
const A = personaje({ ropa: 'azul', sombrero: 'gorra_marron', bufanda: 'amarilla_viento' });                       // el artillero
const A2 = personaje({ ropa: 'azul', sombrero: 'gorra_marron', bufanda: 'amarilla_viento', calzado: 'bota_blanca' });   // sin botas, en medias
const I = personaje({ ropa: 'traje', sombrero: 'fedora_gris', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });   // el interrogador
const S1 = personaje({ ropa: 'militar', sombrero: 'casco_militar' }), S2 = personaje({ ropa: 'militar', sombrero: 'casco_militar' });
const oculto = { visible: false };
const pon = (P, pose, giro = 0) => { P.posar(pose); P.raiz.rotation.order = 'ZYX'; P.raiz.rotation.y = giro; P.raiz.rotation.z *= Math.max(0, Math.cos(giro)); };

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [AX - 1.2, AY - 9.5, AZ - 1.6], look: [AX + 1.2, AY + 6, AZ + 4.6], des: 0.3 },
  { t: 1.3, pos: [AX - 0.6, AY - 7.4, AZ - 0.9], look: [AX + 0.9, AY + 6, AZ + 3.6], des: 0.3, glide: true },
  { t: 2.5, pos: [AX + 0.3, AY - 4.9, AZ + 0.6], look: [AX, AY, AZ + 1.75], des: 0.4 },
  { t: sinT - 0.15, pos: [AX - 0.2, AY - 3.6, AZ + 1.2], look: [AX, AY, AZ + 1.8], des: 0.4 },
  { t: c[1], pos: [OX - 0.55, -4.4, 2.2], look: [OX - 0.5, 2.2, 1.85], cut: true, des: 0.4 },
  { t: rioT - 0.3, pos: [OX + 1.35, -1.5, 2.2], look: [OX + 1.4, 1.9, 2.0] },
  { t: espiaT - 0.45, pos: [OX - 0.75, -1.9, 2.2], look: [OX - 0.9, 1.4, 1.95] },
  { t: c[2], pos: [FX - 1.3, -4.4, 1.85], look: [FX - 1.3, 2.5, 1.4], cut: true, des: 0.4 },
  { t: atacaT - 0.1, pos: [FX + 1.2, -4.0, 1.9], look: [FX + 2.6, 2.5, 1.5], des: 0.4 },
  { t: prendeT - 0.25, pos: [FX + 2.8, -3.2, 1.8], look: [FX + 3.6, 2.0, 1.3], des: 0.5 },
  { t: c[3], pos: [FX - 2.4, -2.3, 1.95], look: [FX - 2.5, 1.2, 1.75] },
  { t: para4T - 0.3, pos: [FX + 1.1, -0.9, 1.6], look: [FX + 1.15, 2.2, 1.5], foco: 3 },
  { t: guardT - 0.2, pos: [FX - 0.9, -4.3, 1.85], look: [FX - 0.9, 2.5, 1.4], des: 0.4 },
  { t: c[4], pos: [FX - 1.0, -3.2, 1.9], look: [FX - 0.8, 1.3, 1.6], des: 0.5 },
  { t: peroT - 0.15, pos: [FX + 0.45, -2.6, 1.8], look: [FX + 0.5, 2.0, 1.5], des: 0.6 },
  { t: ardeT - 0.3, pos: [FX + 0.2, -2.0, 1.8], look: [FX + 0.3, 2.0, 1.5], des: 0.5 },
  { t: c[5], pos: [FX - 0.3, -4.6, 1.9], look: [FX - 0.3, 2.5, 1.4], des: 0.4 },
  { t: saltarT - 0.2, pos: [FX - 1.2, -1.4, 1.9], look: [FX - 1.2, 2.4, 1.5], des: 0.5 },
  { t: c[6], pos: [AX + 0.4, AY - 6.2, AZ - 0.6], look: [AX + 0.2, AY, AZ + 1.5], cut: true, des: 0.4 },
  { t: dosT - 0.2, pos: [AX + 0.9, AY - 4.4, AZ + 0.9], look: [AX + 0.5, AY, AZ + 1.5], des: 0.5 },
  { t: desmT - 0.4, pos: [AX - 0.1, AY - 3.3, AZ + 1.4], look: [AX, AY, AZ + 1.7], des: 0.5 },
  { t: c[7], pos: [HOYO.x + 0.4, -3.6, 3.4], look: [HOYO.x, HOYO.y, 0.5], cut: true, des: 0.4 },
  { t: abreT - 0.2, pos: [HOYO.x + 0.2, -3.5, 1.5], look: [HOYO.x + 0.15, HOYO.y, 0.6], des: 0.5 },
  { t: tiradoT - 0.15, pos: [HOYO.x, -4.6, 2.3], look: [HOYO.x + 0.1, HOYO.y, 1.2], des: 0.4 },
  { t: abetosT - 0.3, pos: [HOYO.x - 0.4, -5.6, 1.6], look: [ARB.x, ARB.y, 5.6], des: 0.3, glide: true },
  { t: c[8], pos: [HOYO.x, -3.6, 2.1], look: [HOYO.x, HOYO.y, 1.5], des: 0.4 },
  { t: piernasT - 0.2, pos: [HOYO.x + 0.1, -2.9, 1.5], look: [HOYO.x, HOYO.y, 1.0], des: 0.5 },
  { t: rodT - 0.3, pos: [HOYO.x + 0.2, -2.3, 1.5], look: [HOYO.x + 0.1, HOYO.y, 1.25], des: 0.5 },
  { t: c[9], pos: [ARB.x - 0.6, -5.4, 2.0], look: [ARB.x - 0.5, 0.2, 4.9], des: 0.3 },
  { t: unaT + 0.2, pos: [ARB.x - 0.6, -5.0, 2.0], look: [ARB.x - 0.6, 0.2, 2.0], des: 0.3, glide: true },
  { t: medioT - 0.15, pos: [REG.x + 1.65, -5.0, 1.5], look: [REG.x + 1.65, 0.4, 0.75], des: 0.5 },
  { t: c[10], pos: [HOYO.x, -4.0, 2.1], look: [HOYO.x, HOYO.y, 1.45], des: 0.4 },
  { t: frioT - 0.2, pos: [HOYO.x + 0.1, -2.4, 2.1], look: [HOYO.x, HOYO.y, 1.85], des: 0.5 },
  { t: soplaT - 0.2, pos: [HOYO.x + 0.3, -2.0, 2.1], look: [HOYO.x + 0.1, HOYO.y, 1.95], des: 0.5 },
  { t: captT - 0.7, pos: [HOYO.x, -5.0, 2.2], look: [HOYO.x, HOYO.y, 1.5], des: 0.35 },
  { t: c[11], pos: [OX - 0.55, -4.4, 2.2], look: [OX - 0.5, 2.2, 1.85], cut: true, des: 0.4 },
  { t: escT - 0.25, pos: [OX + 1.1, -1.6, 2.2], look: [OX + 1.15, 1.9, 2.05] },
  { t: espia2T - 0.4, pos: [OX - 0.8, -2.0, 2.2], look: [OX - 0.9, 1.4, 1.9] },
  { t: c[12], pos: [OX - 0.85, -1.9, 2.2], look: [OX - 0.85, 1.4, 1.95], des: 0.5 },
  { t: busqT - 0.2, pos: [MAPA.x, 1.5, 2.6], look: [MAPA.x, 5.1, 2.75], des: 0.6 },
  { t: lugarT - 0.6, pos: [CRUZM.x - 0.2, 2.6, 2.6], look: [CRUZM.x, 5.1, CRUZM.z + 0.05], foco: 2.5 },
  { t: c[13], pos: [RX + 0.75, -4.3, 2.2], look: [RX + 0.75, 3.4, 1.7], cut: true, des: 0.35 },
  { t: restosT - 0.2, pos: [RX + 0.75, -3.0, 2.0], look: [RX + 0.75, 3.4, 1.6], des: 0.4 },
  { t: ahiT - 0.15, pos: [RX + 0.8, -0.4, 1.6], look: [RX + 0.8, 3.3, 1.45], foco: 3.4 },
  { t: abrirT - 0.5, pos: [RX + 0.8, 0.5, 1.55], look: [RX + 0.8, 3.3, 1.5], foco: 2.7 },
  { t: c[14], pos: [OX + 0.2, -3.6, 2.2], look: [OX + 0.3, 2.0, 1.9], cut: true, des: 0.5 },
  { t: rieT - 0.3, pos: [OX + 1.15, -1.2, 2.2], look: [OX + 1.2, 1.9, 2.05] },
  { t: c[15], pos: [OX, -3.9, 2.2], look: [OX + 0.05, 2.0, 1.85], des: 0.4 },
  { t: certT - 0.35, pos: [OX + 0.2, -2.4, 2.0], look: [OX + 0.2, 1.6, 1.8], des: 0.5 },
  { t: c[16], pos: [OX - 0.5, -1.9, 2.2], look: [OX - 0.5, 1.4, 1.95], des: 0.5 },
  { t: deciaT - 0.2, pos: [OX - 0.5, -1.4, 2.2], look: [OX - 0.5, 1.4, 2.05], des: 0.5 },
]);

// ---------- carteles (grandes: 2) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('¡SIN PARACAÍDAS!', 2.5, c[1] - 0.05, 74);
grande('Alemania · 1944', c[15] + 0.05, certT - 0.4, 70);
tag({ text: 'Interrogador', en: () => I.punto(0, 1.95), off: [150, -170], from: c[1] + 0.15, to: rioT - 0.35 });
tag({ text: 'Artillero de cola', en: () => A.punto(0, 1.95), off: [130, -190], from: artT - 0.05, to: para4T - 0.35 });
tag({ text: 'Torreta', en: [FX - 3.3, 2.0, 1.9], off: [110, -330], from: guardT - 0.15, to: c[4] - 0.1 });
tag({ text: 'Rodilla torcida', en: () => mundo.localToWorld(V(HOYO.x + 0.12, HOYO.y, 0.5)), off: [230, 40], from: rodT - 0.1, to: c[9] - 0.1 });
tag({ text: 'Nieve', en: [REG.x, REG.y, 0.2], off: [70, 190], from: medioT + 0.1, to: c[10] - 0.1 });
tag({ text: 'En su lugar', en: () => gW.localToWorld(V(PARR.x, PARR.y - 0.2, PARR.z + 0.3)), off: [-210, -330], from: quemadoT - 0.1, to: abrirT - 0.55 });
tag({ text: 'Sin abrir', en: () => gW.localToWorld(V(PARR.x + 0.27, PARR.y - 0.25, PARR.z + 0.13)), off: [220, 260], from: abrirT - 0.35, to: c[14] - 0.1 });

// ---------- sonidos ----------
sfx(0.05, 'hiss', 0.35); sfx(c[1] + 0.2, 'tap', 0.4);
sfx(atacaT, 'boom', 0.7); sfx(atacaT + 0.15, 'clang', 0.45); sfx(prendeT, 'hiss', 0.45);
sfx(ardeT - 0.1, 'puff', 0.6); sfx(saltarT + 0.05, 'clang', 0.4); sfx(saltaT + 0.1, 'puff', 0.4);
sfx(desmT, 'tap', 0.3); sfx(abreT, 'tap', 0.35); sfx(rodT, 'tap', 0.4);
for (let i = 0; i < 4; i++) sfx(c[9] + 0.25 + i * 0.42, 'tap', 0.55); sfx(c[9] + 2.0, 'thud', 0.6); sfx(c[9] + 2.02, 'puff', 0.6);
sfx(captT - 0.5, 'step', 0.4); sfx(captT - 0.1, 'step', 0.4);
sfx(lugarT - 0.3, 'tap', 0.5); sfx(ahiT - 0.03, 'riser_to', 0.6); sfx(ahiT, 'thud', 0.5); sfx(certT, 'tap', 0.55);
k.sacudir(atacaT, 0.14, 0.8);

// ============================== línea de tiempo ==============================
const m4 = new THREE.Matrix4();
const ATERRIZA = c[9] + 2.0;

function cielo(t, on) {
  gCielo.visible = on;
  if (!on) { [...fuegoAv.map(x => x.m), ...humoAv.map(x => x.m)].forEach(m => { m.visible = false; }); return; }
  const gancho = t < c[1];
  // el avión se aleja hacia arriba: el que cae se queda en el centro del cuadro
  avion.visible = gancho; avion.position.set(AX + 2.5 + 2.2 * t, AY + 17 + 2 * t, AZ + 11.5 + 3.2 * t + 0.5 * t * t); avion.rotation.set(0.5 + 0.05 * Math.sin(t * 1.7), 0.10 + 0.03 * Math.sin(t * 2.3), -0.12); avion.updateMatrixWorld(true);
  helices.forEach((h, i) => { h.rotation.x = t * (i > 1 ? 21 : 6); });
  fuegoAv.forEach(f => { const p = avion.localToWorld(V(f.x, f.y, f.z)); mundo.worldToLocal(p); llamaEn(f.m, t, p.x, p.y, p.z, gancho ? f.s * 1.25 : 0, f.f); });
  humoAv.forEach((h, i) => { const u = (t * 0.55 + h.f) % 1, p = mundo.worldToLocal(avion.localToWorld(V(1.5 - 26 * u, h.y, 0.6 + 2.5 * u + h.d * u * 2)));
    ver(h.m, gancho, p.x, p.y, p.z, 1.6 + 5.5 * u, 1.6 + 5.5 * u, 0.8 * (1 - u * u)); });
  nubes.forEach(n => { const d = n.userData, z = ((d.z + t * 22 + 45) % 90) - 45; n.position.set(d.x + AX * 0.5, d.y, AZ + z); });
  rayas.forEach(r => { const d = r.userData, u = (t * 1.5 + d.f) % 1; r.position.set(AX + d.x, AY + d.y, AZ - 3 + 9 * u); r.scale.set(1, 1, d.l); r.material.opacity = 0.7 * Math.sin(u * Math.PI); });
  const kf = gancho ? popIn(t, 0.9, 2.45, 0.3) : 0; flecha.visible = kf > 0.01; flecha.position.set(AX + 1.15, AY + 0.2, AZ + 0.2); flecha.scale.setScalar(Math.max(kf, 0.001));
  if (gancho) {
    pon(A, vivo({ x: AX, y: AY, alto: AZ + 0.25 * Math.sin(t * 2.6), cara: 'sorpresa', brazos: mezclar(ARRIBA, POSES.abierto, 0.5 + 0.5 * Math.sin(t * 7)), piernas: mezclar(PIERNAS.quieto, PIERNAS.paso, 0.5 + 0.5 * Math.sin(t * 8)) }, t, 0), 0.22 * Math.sin(t * 2.4 + 0.5));
    velo200.visible = false;
  } else {
    const dm = prog(t, desmT - 0.1, desmT + 0.4);
    pon(A, vivo({ x: AX, y: AY, alto: AZ + 0.2 * Math.sin(t * 2.6), cara: dm > 0.5 ? 'serio' : 'sorpresa', brazos: mezclar(mezclar(ARRIBA, POSES.abierto, 0.5 + 0.5 * Math.sin(t * 7)), ARRIBA, dm),
      piernas: mezclar(PIERNAS.quieto, PIERNAS.paso, (1 - dm) * (0.5 + 0.5 * Math.sin(t * 8))) }, dm > 0.5 ? t * 0.3 : t, 0), 0.2 * Math.sin(t * 2.4) + dm * (0.5 + 0.35 * (t - desmT)));
    const kv = popIn(t, dosT - 0.1, desmT - 0.45, 0.25); velo200.visible = kv > 0.01; velo200.position.set(AX + 0.55, AY - 0.3, AZ + 2.9); velo200.scale.setScalar(Math.max(kv, 0.001));
  }
}

function fuselaje(t, on) {
  gFus.visible = on;
  if (!on) { [...fuegoFus.map(x => x.m), ...fuegoBulto, ...humoFus.map(x => x.m), ...balas.map(x => x.m)].forEach(m => { m.visible = false; }); return; }
  const arde = t > ardeT - 0.15;
  bultoSano.visible = !arde; bultoQuemado.visible = arde;
  balas.forEach((b, i) => { const u = (t - atacaT - b.d) / 0.35; ver(b.m, u > 0 && u < 1, b.x, 2.3, b.z, 0.55 * (1 - u) + 0.15); agujeros[i].visible = t > atacaT + b.d; });
  // el fuego avanza desde la derecha
  const avance = lerp(0, 1, prog(t, prendeT - 0.2, c[5]));
  fuegoFus.forEach((f, i) => { const lim = FX + 5.6 - 3.2 * avance; const on2 = t > prendeT - 0.25 + f.d && f.x > lim - 0.4;
    llamaEn(f.m, t, f.x, f.y, 0.05, on2 ? f.k * back(lin(t, prendeT - 0.25 + f.d, prendeT + 0.1 + f.d)) * (0.75 + 0.4 * avance) : 0, f.f); });
  humoFus.forEach((h, i) => { const u = (t * 0.5 + h.f) % 1; ver(h.m, t > prendeT, FX + 1.5 + h.x - 2.5 * u, 1.9, 2.0 + 0.6 * u, 0.5 + 0.9 * u, 0.5 + 0.9 * u, 0.5 * Math.sin(u * Math.PI)); });
  fuegoBulto.forEach((m, i) => llamaEn(m, t, PAR.x + (i - 1) * 0.3, PAR.y - 0.22 - i * 0.02, PAR.z - 0.2, arde ? [0.8, 1.15, 0.85][i] * back(lin(t, ardeT - 0.15, ardeT + 0.15)) : 0, i * 2));
  // la puerta de salida se abre
  const ab = prog(t, saltarT - 0.25, saltarT + 0.1); puerta.position.x = SAL.x - 0.95 * ab;
  // el artillero
  let p;
  if (t < c[3]) p = { x: FX - 2.3, y: 1.0, cara: t > atacaT ? 'sorpresa' : 'normal', brazos: t > atacaT ? ARRIBA : 'quieto', alto: hop(t, atacaT + 0.02, 0.22), aplastar: settle(t, atacaT, 0.18) };
  else if (t < c[4]) p = { x: FX - 2.3, y: 1.0, cara: t > guardT - 0.2 ? 'triste' : 'serio', brazos: t > para4T - 0.4 ? mezclar(POSES.quieto, POSES.senala, prog(t, para4T - 0.4, para4T - 0.1)) : 'jarras' };
  else if (t < c[5]) { const susto = t > ardeT - 0.15;
    p = susto ? { x: FX - 0.05 - 0.2 * prog(t, ardeT - 0.1, ardeT + 0.25), y: 1.3, cara: 'sorpresa', brazos: mezclar(ARRIBA, TAPA, prog(t, ardeT + 0.3, ardeT + 0.6)), alto: hop(t, ardeT - 0.12, 0.2), aplastar: settle(t, ardeT - 0.1, 0.16) }
      : { ...camina(t, c[4] + 0.05, peroT + 0.1, FX - 2.3, FX - 0.05, 1.25), cara: t > peroT ? 'sorpresa' : 'serio', ...(t > peroT + 0.1 ? { brazos: mezclar(POSES.quieto, ACERCA, prog(t, peroT + 0.1, peroT + 0.35)) } : {}) }; }
  else { const sal = lin(t, saltaT, saltaT + 0.5), ac = prog(t, saltarT - 0.75, saltarT - 0.3), mira = t > saltarT - 0.2;
    p = { x: lerp(lerp(FX - 0.25, FX - 0.6, ac), SAL.x, lin(t, saltaT, saltaT + 0.3)), y: lerp(lerp(1.3, 2.0, ac), 2.3, sal), cara: t > saltaT - 0.1 ? 'serio' : mira ? 'triste' : 'sorpresa',
      brazos: t > saltaT ? ARRIBA : t > quemT - 0.2 && !mira ? POSES.senala : mira ? SENALA_IZQ : ENCOGE, alto: hop(t, saltaT, 0.28, 0.5), escala: 0.85 * (1 - 0.45 * sal), visible: sal < 0.98 }; }
  if (p.visible === false) A.posar(oculto); else pon(A, vivo(p, t, 0));
}

function oficina(t, on) {
  gOfi.visible = on;
  if (!on) { cruzMapa.visible = brillo.visible = false; return; }
  const esc1 = t < c[2], esc2 = t >= c[11] && t < c[13], fin = t >= c[14];
  let a, i, s, certFn = null; cert.visible = false; signo.visible = false; rotAvion.visible = esc2 && t > lugarT - 0.2; brillo.visible = false; cruzMapa.visible = false;
  if (esc1) {
    const rie = t > rioT - 0.15;
    a = { x: OX - 1.0, y: 1.4, cara: t > espiaT - 0.2 ? 'sorpresa' : 'triste', brazos: t > espiaT - 0.2 ? ENCOGE : habla(t), alto: hop(t, espiaT - 0.15, 0.12) };
    i = { x: OX + 1.2, y: 1.9, cara: rie ? 'feliz' : 'canchero', brazos: t > espiaT - 0.3 ? SENALA_IZQ : rie ? 'jarras' : 'jarras', alto: rie ? 0.07 * Math.abs(Math.sin(t * 13)) : 0, ladeo: rie ? 6 * Math.sin(t * 13) : 0, inclina: rie ? -4 : 0 };
    s = { x: OX - 2.7, y: 3.0, cara: rie ? 'sonrisa' : 'serio' };
  } else if (esc2) {
    const pide = t > c[12];
    a = { x: OX - 1.0, y: 1.4, cara: pide ? 'serio' : 'triste', brazos: pide ? mezclar(habla(t), POSES.senala, prog(t, busqT - 0.5, busqT - 0.2)) : ENCOGE, alto: hop(t, pideT, 0.1) };
    i = { x: OX + 1.2, y: 1.9, cara: pide ? 'serio' : 'enojado', brazos: pide ? 'jarras' : t > espia2T - 0.3 ? SENALA_IZQ : habla(t, 2) };
    s = { x: pide ? OX - 3.9 : OX - 2.7, y: 3.0, cara: 'serio' };
    const ks = pide ? 0 : popIn(t, escT - 0.2, c[12] - 0.1, 0.25); signo.visible = ks > 0.01; signo.position.set(OX + 1.95, 1.85, 2.75 + 0.05 * Math.sin(t * 5)); signo.scale.setScalar(Math.max(ks, 0.001));
    ver(cruzMapa, t > lugarT - 0.3, CRUZM.x, CRUZM.y, CRUZM.z, 0.42 * popIn(t, lugarT - 0.3, c[13] + 1, 0.22));
  } else {
    const dado = t > certT - 0.3, remate = t >= c[16];
    a = { x: OX - 0.75, y: 1.4, cara: remate ? (t > deciaT ? 'canchero' : 'sonrisa') : dado ? 'feliz' : 'normal', brazos: dado ? POSES.saludo : 'quieto', alto: hop(t, certT - 0.1, 0.14) + hop(t, verdadT, 0.1) };
    i = { x: remate ? OX + 1.7 : OX + 1.2, y: 1.9, cara: t < c[15] ? (t > rieT - 0.2 ? 'triste' : 'sorpresa') : remate ? 'triste' : 'serio', brazos: t < c[15] ? (t > rieT - 0.2 ? 'quieto' : TAPA) : remate ? ENCOGE : dado ? SENALA_IZQ : 'quieto', sinSombrero: t < c[15] && t > rieT - 0.2, inclina: t < c[15] ? 4 : 0 };
    s = { x: remate ? OX - 3.9 : OX - 2.2, y: 3.4, cara: 'sorpresa' };
    // el certificado: aparece sobre el escritorio, crece hacia la cámara y termina en la mano del artillero
    certFn = () => { if (!(t > captoresT - 0.1)) return; cert.visible = true; A.raiz.updateMatrixWorld(true); const kc = back(lin(t, captoresT - 0.1, captoresT + 0.2)), al = prog(t, certT - 0.4, certT - 0.1), mano = prog(t, c[16] - 0.25, c[16] + 0.1);
      const h = manoMundo(A, POSES.saludo); const px = lerp(lerp(OX + 0.6, OX + 0.15, al), h.x + 0.05, mano), py = lerp(lerp(2.4, 1.2, al), h.y - 0.06, mano), pz = lerp(lerp(1.55, 1.8, al), h.z + 0.45, mano);
      cert.position.set(px, py, pz + 0.02 * Math.sin(t * 3)); cert.scale.setScalar(kc * lerp(lerp(0.8, 1.1, al), 0.62, mano)); cert.rotation.y = 0.05 * Math.sin(t * 2.2);
      ver(brillo, t > certT && t < c[16], px + 0.42, py - 0.1, pz + 0.55, 0.3 * popIn(t, certT, c[16], 0.2)); brillo.material.rotation = t * 2; };
  }
  pon(A, vivo(a, t, 0)); pon(I, vivo(i, i.ladeo ? t * 0.3 : t, 2)); pon(S1, vivo(s, t, 4)); if (certFn) certFn();
}

function bosque(t, on) {
  gBos.visible = on;
  if (!on) { [...crac, ...pufNieve.map(x => x.m), dolor, ...aros].forEach(m => { m.visible = false; }); return; }
  const flash = t >= c[9] && t < medioT - 0.15;                                             // el repaso de la caída entre las ramas
  let p, giro = 0, silbFn = null; zetas.forEach(z => { z.visible = false; }); regla.visible = t >= medioT - 0.2 && t < c[10]; silbato.visible = false; dolor.visible = false;
  ramitas.forEach(m => { const d = m.userData, t0 = c[9] + 0.25 + d.n * 0.42, u = t - t0; m.visible = t >= c[9] && u > 0 && u < 1.3;
    if (m.visible) { m.position.set(ARB.x - 0.5 + d.vx * u, ARB.y - 2.75, Math.max(0.12, 5.8 - d.n * 1.4 + d.vz * u - 4.9 * u * u)); m.rotation.set(d.f + d.w * u, d.f, d.w * u * 0.6); } });
  crac.forEach((m, i) => { const t0 = c[9] + 0.25 + i * 0.42; ver(m, t >= t0 && t < t0 + 0.3, ARB.x - 0.5, ARB.y - 2.8, 5.8 - i * 1.4, 1.3 * popIn(t, t0, t0 + 0.3, 0.12)); });
  const tp = t >= c[9] ? ATERRIZA : -99;
  pufNieve.forEach(s => { const u = (t - tp) / 0.9; ver(s.m, u > 0 && u < 1, ARB.x - 0.5 + Math.cos(s.a) * s.v * u, ARB.y - 2.7, 0.2 + Math.abs(Math.sin(s.a)) * s.v * 0.9 * u - 0.8 * u * u, 0.25 + 0.5 * u, 0.25 + 0.5 * u, 0.9 * (1 - u)); });
  aros.forEach(m => { m.visible = false; });
  if (t < c[8]) {                                                                         // tirado en la nieve; abre los ojos
    const desp = t > abreT - 0.05;
    p = { x: HOYO.x - 0.95, y: HOYO.y, alto: 0.3, cara: desp ? (t > tiradoT ? 'triste' : 'sorpresa') : 'serio', brazos: desp ? mezclar(POSES.abierto, ARRIBA, 0.3 + 0.3 * Math.sin(t * 4)) : POSES.abierto }; giro = rad(90);
    if (!desp) zetas.forEach((z, i) => { const u = (t * 0.7 + i * 0.33) % 1; z.visible = true; z.position.set(HOYO.x + 1.2 + 0.4 * u + i * 0.1, HOYO.y - 0.1, 0.9 + 0.9 * u); });
  } else if (t < c[9]) {                                                                  // se sienta, se prueba brazos y piernas
    const par = prog(t, c[8], c[8] + 0.45); giro = rad(90) * (1 - par);
    const br = t < piernasT - 0.2 ? mezclar(POSES.quieto, ARRIBA, 0.5 + 0.5 * Math.sin((t - brazosT) * 9)) : t > rodT - 0.2 ? ACERCA : 'quieto';
    const pn = t > piernasT - 0.2 && t < rodT - 0.3 ? mezclar(PIERNAS.quieto, PIERNAS.paso, 0.5 + 0.5 * Math.sin((t - piernasT) * 11)) : 'quieto';
    p = { x: lerp(HOYO.x - 0.95, HOYO.x, par), y: HOYO.y, alto: 0.3 * (1 - par) + (t > piernasT - 0.2 && t < rodT - 0.3 ? 0.05 * Math.abs(Math.sin((t - piernasT) * 11)) : 0), cara: t > rodT - 0.2 ? 'triste' : t > brazosT - 0.2 ? 'sonrisa' : 'sorpresa', brazos: br, piernas: pn, inclina: t > rodT - 0.2 ? 7 : 0 };
    ver(dolor, t > rodT - 0.1, HOYO.x + 0.12, HOYO.y - 0.1, 0.5, 0.42 * popIn(t, rodT - 0.1, c[9], 0.18) * (1 + 0.15 * Math.sin(t * 14))); dolor.material.rotation = t * 2;
  } else if (flash) {                                                                     // cae entre las ramas, que lo frenan de a una
    const u = lin(t, c[9], ATERRIZA), paso = Math.min(4, u * 4.75), e = Math.floor(paso), fr = paso - e;
    const z = u >= 1 ? 0.3 : Math.max(0.3, 6.0 - (e + (fr * fr)) * 1.42);
    p = { x: ARB.x - 0.5, y: ARB.y - 2.6, alto: z, cara: u >= 1 ? 'serio' : 'sorpresa', brazos: u >= 1 ? POSES.abierto : mezclar(ARRIBA, POSES.abierto, 0.5 + 0.5 * Math.sin(t * 9)), aplastar: settle(t, ATERRIZA, 0.25) }; giro = u >= 1 ? rad(90) : 0.5 * Math.sin(paso * 3.1) + rad(90) * prog(u, 0.85, 1);
    if (u >= 1) p.x = ARB.x - 1.45;
  } else if (t < c[10]) {                                                                 // la regla en la nieve: él, hundido al lado
    p = { x: REG.x + 0.8, y: 0.6, alto: 0.3, cara: 'serio', brazos: POSES.abierto }; giro = rad(90);
  } else {                                                                                // tirita, sopla el silbato, y lo capturan
    const sop = t > soplaT - 0.15 && t < captT - 0.6, preso = t > captT - 0.35;
    p = { x: HOYO.x + (t < soplaT ? 0.035 * Math.sin(t * 38) : 0), y: HOYO.y, cara: preso ? 'sorpresa' : sop ? 'serio' : 'triste', brazos: preso ? ARRIBA : sop ? SOPLA : mezclar(TAPA, POSES.jarras, 0.75 + 0.2 * Math.sin(t * 30)), inclina: sop ? 5 : 0, alto: hop(t, captT - 0.35, 0.12) };
    if (sop) silbFn = () => { A2.raiz.updateMatrixWorld(true); const h = manoMundo(A2, SOPLA); silbato.visible = true; silbato.position.set(h.x - 0.03, h.y - 0.06, h.z + 0.1);
      aros.forEach((m, i) => { const u = ((t - soplaT) * 1.6 + i / 3) % 1; ver(m, true, h.x + 0.25 + 0.9 * u, h.y - 0.1, h.z + 0.2 + 0.35 * u, 0.25 + 0.9 * u, 0.25 + 0.9 * u, 1 - u); }); };
  }
  pon(A2, vivo(p, t, 0), giro); if (silbFn) silbFn();
  if (t >= c[10]) { const t0 = captT - 1.15, t1 = captT - 0.2;
    pon(S1, vivo({ ...camina(t, t0, t1, HOYO.x - 3.6, HOYO.x - 1.35, HOYO.y + 0.5), cara: 'enojado', ...(t > t1 ? { brazos: POSES.senala } : {}) }, t, 3));
    pon(S2, vivo({ ...camina(t, t0 + 0.1, t1 + 0.1, HOYO.x + 3.7, HOYO.x + 1.4, HOYO.y + 0.4), cara: 'serio', ...(t > t1 + 0.1 ? { brazos: SENALA_IZQ } : {}) }, t, 5));
    if (t < t0 - 0.05) { S1.posar(oculto); S2.posar(oculto); }
  } else { S1.posar(oculto); S2.posar(oculto); }
}

function restos(t, on) {
  gRes.visible = on;
  if (!on) { [...humoRes.map(x => x.m), ...llamaRes, brilloRes].forEach(m => { m.visible = false; }); return; }
  humoRes.forEach((h, i) => { const u = (t * 0.22 + h.f) % 1; ver(h.m, true, h.x + 0.8 * u + 0.3 * Math.sin(u * 6 + i), h.y, 1.5 + 8 * u, 0.9 + 2.6 * u, 0.9 + 2.6 * u, 0.6 * (1 - u * u)); });
  llamaEn(llamaRes[0], t, RX + 3.9, 2.4, 0.7, 0.9, 1); llamaEn(llamaRes[1], t, RX - 3.3, 5.1, 0.2, 0.7, 3);
  const ve = t > ahiT - 0.1;
  pon(I, vivo({ ...camina(t, c[13] - 0.4, restosT + 0.35, RX - 2.3, RX - 0.8, 2.2), cara: ve ? 'sorpresa' : 'serio', ...(ve ? { brazos: POSES.senala, alto: hop(t, ahiT - 0.08, 0.18) } : {}) }, t, 2));
  pon(S2, vivo({ ...camina(t, c[13] - 0.2, restosT + 0.5, RX + 3.6, RX + 2.35, 2.6), cara: ve ? 'sorpresa' : 'serio', ...(ve ? { brazos: TAPA } : {}) }, t, 5));
  const b = gW.localToWorld(V(PARR.x + 0.27, PARR.y - 0.3, PARR.z + 0.13)); mundo.worldToLocal(b);
  ver(brilloRes, t > abrirT - 0.3, b.x + 0.22, b.y, b.z + 0.16, 0.26 * popIn(t, abrirT - 0.3, c[14], 0.2)); brilloRes.material.rotation = t * 2.5;
}

k.run(t => {
  const x = camera.position.x, enC = Math.abs(x) < 30, enF = Math.abs(x - FX) < 30, enO = Math.abs(x - OX) < 30, enB = Math.abs(x - BX) < 30, enR = Math.abs(x - RX) < 30;
  [A, A2, I, S1, S2].forEach(p => p.posar(oculto));
  cielo(t, enC); fuselaje(t, enF); oficina(t, enO); bosque(t, enB); restos(t, enR);
  copos.visible = enB || enR;
  if (copos.visible) { const cx = enB ? BX : RX; for (let i = 0; i < NN; i++) { const p = COPOS[i]; nPos[i * 3] = cx + p.x + 0.3 * Math.sin(t * 0.8 + p.f); nPos[i * 3 + 1] = p.y; nPos[i * 3 + 2] = ((p.z - t * p.v * 0.9) % 9 + 9) % 9; } nGeo.attributes.position.needsUpdate = true; }
});
