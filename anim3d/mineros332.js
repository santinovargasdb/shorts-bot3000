// "Tenían comida para 2 DÍAS… y lo que los salvó fue no comérsela" (historia, @lavozdelaburo, lote lvdl-1b, rehecho de 'mineros33').
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba. Época 2010.
// Decorados, lado a lado en x:
//   REFUGIO (0): la cámara de roca a 700 m: el armario de emergencia con las latas y la leche, la mesa con los 33 vasitos,
//                los bidones de agua, las rayas de los días en la pared y los focos colgados.
//   GALERÍA (60): el túnel con el derrumbe que tapa la salida; después la punta del taladro que rompe la roca.
//   SUPERFICIE (120): el desierto de Atacama: la boca de la mina con las familias, la torre de sondaje y la torre del
//                rescate con la cápsula Fénix.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, relleno, popIn, hop, settle, vivo, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';

const k = await montar('mineros332', { sol: { rx: -50, rz: 25, energia: 7.5, color: [1.0, 0.92, 0.80] } });
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, texto, personaje, en } = L;
const azar = rng(33), entre = (a, b) => a + (b - a) * azar(), de = l => l[Math.floor(azar() * l.length)];
const XR = 0, XG = 60, XS = 120;

// ---------- tiempos ----------
const comidaT = at('comida'), comerT = at('comersela', c[0]);
const nadieT = at('nadie', c[1]);
const comamosT = at('comamos', c[2]);
const buscarT = at('buscar', c[3]);
const votanT = at('votan', c[4]), partesT = at('partes', c[4]);
const cuchT = at('cucharadas', c[5]), lecheT = at('leche', c[5]), cadaT = at('cada', lecheT);
const quinT = at('quincena', c[6]);
const ochoT = at('ocho', c[7]);
const taladrosT = at('taladros', c[8]);
const largoT = at('largo', c[9]);
const escribenT = at('escriben', c[10]);
const cuentaT = at('cuenta', c[11]);
const diecT = at('diecisiete', c[12]), rompeT = at('rompe', c[12]);
const golpeanT = at('golpean', c[13]), papelT = at('papel', c[13]);
const saleT = at('sale', c[14]), estamosT = at('estamos', c[14]);
const capsT = at('capsula', c[15]);
const salvoT = at('salvo', c[16]);

// ---------- materiales ----------
const [tablas, chapa, ladrillo] = await Promise.all([L.pbr('brown_planks_05', 0.6), L.pbr('corrugated_iron', 0.5, [1.1, 1.05, 1.0]), L.pbr('factory_wall', 0.3)]);
const rocaM = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(0.25, 0.22, 0.19), roughness: 1, flatShading: true });
const rocaC = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(0.36, 0.32, 0.28), roughness: 1, flatShading: true });
const rocaD = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(0.42, 0.40, 0.38), roughness: 1, flatShading: true });
const tierra = toon([0.62, 0.42, 0.26], 0.75), tierraOsc = toon([0.40, 0.27, 0.17], 0.75), arena = toon([0.86, 0.66, 0.44], 0.8);
const cerro = [toon([0.78, 0.52, 0.32], 0.72), toon([0.70, 0.45, 0.28], 0.72), toon([0.85, 0.60, 0.38], 0.72)];
const blanco = toon([0.92, 0.92, 0.90], 0.75), gris = toon([0.55, 0.57, 0.6], 0.7), negro = toon([0.05, 0.05, 0.06], 0.7);
const amarillo = toon([1.0, 0.72, 0.05], 0.7), rojo = toon([0.82, 0.10, 0.10], 0.7), azul = toon([0.10, 0.22, 0.62], 0.7);
const madera = toon([0.48, 0.30, 0.15], 0.7), maderaC = toon([0.68, 0.48, 0.28], 0.75), acero = liso([0.55, 0.57, 0.6], 0.35);
const latonM = toon([0.80, 0.82, 0.85], 0.7), naranja = toon([1.0, 0.45, 0.08], 0.7);
const focoM = liso([1, 0.93, 0.75], 0.4, [1, 0.88, 0.6], 2.2);
await L.cargarPiezas();
const R = await relleno(L, ['taller'], 21);
const I = kitInterior(L, R);
const { bolaTex, chispaTex, figura, ver, manoMundo } = efectos(L);

/** Superficie de roca: plano con bultos (normal hacia -y antes de girar). giro: 'fondo' | 'techo' | 'izq' | 'der'. */
function roca(w, h, pos, giro, mat = rocaM, amp = 0.35, seg = 3) {
  const g = new THREE.PlaneGeometry(w, h, Math.ceil(w * seg), Math.ceil(h * seg)), p = g.attributes.position, f = entre(0, 50);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i);
    const n = Math.sin(x * 1.7 + f) * Math.cos(y * 1.3 + f * 0.7) + 0.6 * Math.sin(x * 3.9 + y * 2.3 + f) + 0.35 * Math.sin(x * 7.3 - y * 6.1);
    const borde = Math.min(1, (w / 2 - Math.abs(x)) * 2, (h / 2 - Math.abs(y)) * 2);
    p.setZ(i, amp * n * Math.max(0.15, borde)); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.position.set(...pos);
  if (giro === 'fondo') m.rotation.x = Math.PI / 2; else if (giro === 'techo') m.rotation.x = Math.PI;
  else if (giro === 'izq') { m.rotation.order = 'YXZ'; m.rotation.y = Math.PI / 2; } else if (giro === 'der') { m.rotation.order = 'YXZ'; m.rotation.y = -Math.PI / 2; }
  L.mundo.children.includes(m) || (grupoActual || L.mundo).add(m); return m;
}
let grupoActual = null;
const enG = g => { grupoActual = g; return en(g); };
/** Piedra de dibujo (bola deformada) con material toon o de roca. */
function piedra(x, y, z, r, mat = rocaC, sx = 1, sy = 1, sz = 0.8) {
  const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position, f = entre(0, 9);
  for (let j = 0; j < p.count; j++) { const v = new THREE.Vector3().fromBufferAttribute(p, j); v.multiplyScalar(1 + 0.22 * Math.sin(v.x * 5 + f) * Math.cos(v.y * 4 + f)); p.setXYZ(j, v.x * sx, v.y * sy, v.z * sz); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.position.set(x, y, z); m.rotation.z = entre(0, 6); (grupoActual || L.mundo).add(m); return m;
}
/** Cartel de chapa con texto ajustado. */
function cartel(x, y, z, w, h, txt, fondo, color, alto = 0.2, familia) {
  caja([w, 0.04, h], [x, y, z], fondo); const t = texto(txt, alto, color, { ancho: w - 0.14, familia }); t.position.set(x, y - 0.03, z); return t;
}
/** Foco colgado del techo con su cable. */
function foco(x, y, z) { cil(0.008, 0.5, [x, y, z + 0.25], negro, 5); const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), focoM); b.position.set(x, y, z - 0.05); grupoActual.add(b); }
/** Lata de atún (cilindro chato con etiqueta azul). */
function lata(x, y, z, padre) { const g = new THREE.Group(); g.position.set(x, y, z); (padre || grupoActual).add(g);
  cil(0.09, 0.07, [0, 0, 0.035], latonM, 16, g); cil(0.092, 0.035, [0, 0, 0.035], azul, 16, g); return g; }
/** Caja de leche (blanca con franja azul). */
function leche(x, y, z) { caja([0.14, 0.09, 0.24], [x, y, z + 0.12], blanco); caja([0.145, 0.095, 0.06], [x, y, z + 0.16], azul); }
/** Bandera chilena chica en un palo. */
function bandera(x, y, alto = 2.6, s = 1) {
  cil(0.025, alto, [x, y, alto / 2], gris, 6); const w = 0.9 * s, h = 0.6 * s, z = alto - h / 2;
  caja([w, 0.02, h / 2], [x + w / 2, y, z + h / 4], blanco); caja([w, 0.02, h / 2], [x + w / 2, y, z - h / 4], rojo);
  caja([w / 3, 0.025, h / 2], [x + w / 6, y, z + h / 4], azul);
  const e = texto('★', h * 0.32, '#ffffff', { ancho: w / 4 }); e.position.set(x + w / 6, y - 0.02, z + h / 4);
}

// ============================== REFUGIO (0) ==============================
const gR = enG(new THREE.Group()); mundo.add(gR);
const F = 5.5, AN = 8.4, ALTO = 4.1;
caja([AN + 2, 10, 0.2], [XR, 1.0, -0.1], tierra);
roca(AN + 1.5, ALTO + 1.2, [XR, F + 0.1, ALTO / 2], 'fondo', rocaM, 0.3);
roca(ALTO + 1, 10, [XR - AN / 2 - 0.1, 1.0, ALTO / 2], 'izq', rocaM, 0.3);
roca(ALTO + 1, 10, [XR + AN / 2 + 0.1, 1.0, ALTO / 2], 'der', rocaM, 0.3);
roca(AN + 1.5, 10, [XR, 1.0, ALTO + 0.1], 'techo', rocaM, 0.25);
// malla de acero en el techo
const mallaM = toon([0.30, 0.30, 0.32], 0.8);
for (let x = -AN / 2; x <= AN / 2; x += 0.6) caja([0.015, 9, 0.015], [XR + x, 1.0, ALTO - 0.3], mallaM);
for (let y = -3.4; y <= F; y += 0.6) caja([AN, 0.015, 0.015], [XR, y, ALTO - 0.3], mallaM);
// el armario de emergencia (izquierda del fondo), con las puertas abiertas
const AX = XR - 2.2, AY = F - 0.5;
const armM = toon([0.85, 0.86, 0.84], 0.72);
caja([1.6, 0.04, 2.3], [AX, AY + 0.28, 1.15], toon([0.55, 0.57, 0.58], 0.8));                  // fondo del armario
for (const s of [-1, 1]) caja([0.05, 0.6, 2.3], [AX + s * 0.78, AY, 1.15], armM);
caja([1.6, 0.6, 0.05], [AX, AY, 2.28], armM); caja([1.6, 0.6, 0.1], [AX, AY, 0.05], armM);
for (const z of [0.5, 1.05, 1.6]) caja([1.5, 0.55, 0.04], [AX, AY, z], gris);
const puertasA = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(AX + s * 0.8, AY - 0.3, 0.05); gR.add(g);
  caja([0.8, 0.04, 2.2], [-s * 0.4, 0, 1.1], toon([0.85, 0.86, 0.84], 0.72), [0, 0, 0], g); caja([0.04, 0.06, 0.25], [-s * 0.72, -0.04, 1.15], negro, [0, 0, 0], g); return g; });
cartel(AX, AY - 0.32, 2.48, 1.5, 0.3, 'EMERGENCIA', rojo, '#ffffff', 0.17);
// latas y leche en los estantes (se van vaciando)
const latasA = [], lechesA = [];
for (const [z, n] of [[1.62, 7], [1.07, 7]]) for (let i = 0; i < n; i++) latasA.push(lata(AX - 0.6 + i * 0.2, AY - 0.12, z));
for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set(AX - 0.55 + i * 0.22, AY - 0.12, 0.52); gR.add(g); en(g);
  leche(0, 0, 0); en(gR); lechesA.push(g); }
// cartel del refugio y la pizarra de los días (rayas)
cartel(XR - 0.3, F - 0.36, 3.45, 1.9, 0.42, 'REFUGIO', toon([0.15, 0.35, 0.18], 0.8), '#f4ecd8', 0.24);
const pizarraX = XR + 1.7, PZ = 2.75, rayas = [];
caja([2.0, 0.06, 1.1], [pizarraX, F - 0.38, PZ + 0.15], toon([0.12, 0.13, 0.12], 0.8));
const tDias = texto('DÍAS', 0.12, '#e8e8e0', { ancho: 0.8, familia: 'mano' }); tDias.position.set(pizarraX - 0.6, F - 0.42, PZ + 0.55);
for (let i = 0; i < 17; i++) { const grupo = Math.floor(i / 5), j = i % 5, x = pizarraX - 0.75 + grupo * 0.42 + j * 0.07;
  rayas.push(j === 4 ? caja([0.36, 0.01, 0.025], [x - 0.14, F - 0.42, PZ], blanco, [0, rad(-35), 0]) : caja([0.025, 0.01, 0.38], [x, F - 0.42, PZ], blanco)); }
// mesa con los 33 vasitos
const MX = XR + 1.4, MY = 2.6, MZ = I.mesa(MX, MY, 2.2, 0.8, 0.76, madera);
const vasos = [];
for (let i = 0; i < 33; i++) { const fila = Math.floor(i / 11), col = i % 11; const v = cil(0.045, 0.1, [MX - 1.25 + col * 0.25, MY - 0.32 + fila * 0.28, MZ + 0.05], blanco, 10); vasos.push(v); }
const cuchara = new THREE.Group(); gR.add(cuchara); en(cuchara);
caja([0.02, 0.01, 0.22], [0, 0, 0.11], acero, [0, 0, 0], cuchara); const cuenco = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 6), acero); cuenco.scale.set(1, 0.5, 1.4); cuenco.position.z = 0.24; cuchara.add(cuenco); cuchara.scale.setScalar(1.5);
en(gR);
const latAbierta = lata(MX + 1.05, MY + 0.15, MZ);
const papeles = [0, 1, 2].map(i => caja([0.2, 0.28, 0.005], [MX - 0.6 + i * 0.35, MY + 0.3, MZ + 0.005], toon([0.96, 0.94, 0.86], 0.85), [0, 0, entre(-0.4, 0.4)]));
// bidones de agua, cajones y neumático contra la pared
R.poner('Barrel_01', [XR + 3.3, F - 0.6, 0], 0.3); R.poner('Barrel_01', [XR + 3.45, F - 1.6, 0], 1.3);
R.poner('wooden_crate_01', [XR - 3.5, F - 1.3, 0], 0.2); R.poner('cardboard_box_01', [XR - 3.45, F - 1.25, 0.75], 0.4);
R.poner('old_tyre', [XR + 3.4, 1.2, 0], 0.5); R.poner('hand_truck', [XR - 3.3, 1.0, 0], 0.6);
// banco detrás de la mesa
caja([3.0, 0.4, 0.5], [MX, MY + 0.85, 0.25], madera);
R.suelo([XR - 4, -2.8, XR + 4, F - 0.2], { hojas: 0, papeles: 0.03, piedras: 4 });
for (let i = 0; i < 10; i++) piedra(XR + entre(-3.8, 3.8), F - entre(0.2, 0.7), 0.1, entre(0.15, 0.35), rocaC);
for (const [x, y] of [[-2.0, 0.5], [1.5, 0.5], [-0.3, 3.6], [2.4, 4.2]]) foco(XR + x, y, ALTO - 0.6);
const luzR = []; for (const [x, y, kk] of [[-1.5, 0.6, 22], [1.6, 0.8, 18], [0, F - 1.6, 34]]) { const l = new THREE.PointLight(0xffeedd, kk, 0, 2); l.position.set(XR + x, y, 3.1); gR.add(l); luzR.push([l, kk]); }
const polvoR = Array.from({ length: 22 }, (_, i) => ({ m: figura(bolaTex, [0.55, 0.45, 0.36], gR), x: entre(-3.8, 3.8), y: entre(-0.5, 4.5), f: i / 22 }));
const caidaR = Array.from({ length: 14 }, (_, i) => ({ m: figura(bolaTex, [0.5, 0.4, 0.3], gR), x: entre(-2.5, 2.5), y: entre(1.5, 4.5), f: i / 14 }));
en(null); grupoActual = null;

// ============================== GALERÍA (60) ==============================
const gG = enG(new THREE.Group()); mundo.add(gG);
const GA = 6, GF = 7.2, GH = 3.9;
caja([GA + 3, 14, 0.2], [XG, 1.5, -0.1], tierraOsc);
roca(GH + 1, 12, [XG - GA / 2, 1.5, GH / 2], 'izq', rocaM, 0.35);
roca(GH + 1, 12, [XG + GA / 2, 1.5, GH / 2], 'der', rocaM, 0.35);
roca(GA + 1.5, 12, [XG, 1.5, GH], 'techo', rocaM, 0.3);
roca(GA + 1.5, GH + 1, [XG, GF + 1.2, GH / 2], 'fondo', rocaM, 0.3);
// el derrumbe: bloques que tapan el túnel
for (let i = 0; i < 26; i++) { const x = entre(-2.8, 2.8), r = entre(0.45, 1.1); piedra(XG + x, GF - entre(0, 1.2), entre(0.2, 3.4), r, i % 3 ? rocaD : rocaC, 1, 0.9, 0.85); }
for (let i = 0; i < 9; i++) piedra(XG + entre(-2.4, 2.4), GF - 1.6 - entre(0, 0.8), 0.3, entre(0.4, 0.7), rocaD, 1.2, 1, 0.7);
for (let i = 0; i < 12; i++) piedra(XG + entre(-2.6, 2.6), GF - entre(1.2, 2.6), 0.1, entre(0.12, 0.35), rocaC);
// marcos de madera del túnel (cuadros de fortificación)
for (const y of [-0.5, 3.0]) { for (const s of [-1, 1]) caja([0.22, 0.22, GH - 0.3], [XG + s * (GA / 2 - 0.35), y, (GH - 0.3) / 2], maderaC); caja([GA - 0.5, 0.24, 0.24], [XG, y, GH - 0.3], maderaC); }
const gSal = new THREE.Group(); gG.add(gSal); en(gSal); cartel(XG + 0.9, 3.0 - 0.15, 3.1, 1.2, 0.3, 'SALIDA →', amarillo, '#1e1428', 0.16); en(gG);
R.suelo([XG - 2.8, -3, XG + 2.8, GF - 1.5], { hojas: 0, papeles: 0, piedras: 5 });
// cable con focos a lo largo del túnel
for (const y of [0.8, 4.5]) foco(XG + 1.6, y, GH - 0.55);
const luzG = []; for (const [y, kk] of [[0.5, 18], [4.6, 30]]) { const l = new THREE.PointLight(0xffd9a8, kk, 0, 2); l.position.set(XG + 0.5, y, 3.0); gG.add(l); luzG.push(l); }
// el taladro que rompe el techo cerca del fondo (inclinado)
const TB = new THREE.Vector3(XG + 0.6, 4.6, 0);
const gTal = new THREE.Group(); gG.add(gTal); en(gTal);
cil(0.09, 6, [0, 0, 3], acero, 14, gTal);
const broca = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.35, 12), toon([0.25, 0.25, 0.27], 0.7)); broca.rotation.x = -Math.PI / 2; broca.position.z = -0.12; gTal.add(broca);
cil(0.16, 0.18, [0, 0, 0.12], toon([0.3, 0.3, 0.32], 0.7), 12, gTal);
const cinta = caja([0.2, 0.2, 0.06], [0, 0, 0.75], negro, [0, 0, 0], gTal);
const notaT = caja([0.24, 0.02, 0.3], [0, -0.19, 0.75], toon([0.97, 0.95, 0.88], 0.85), [0, 0, 0], gTal);
en(gG);
gTal.rotation.y = rad(12);
const escombros = Array.from({ length: 10 }, (_, i) => ({ m: piedra(0, 0, 0, entre(0.08, 0.2), rocaC), a: i * 0.63, v: entre(0.6, 1.2) }));
const polvoG = Array.from({ length: 16 }, (_, i) => ({ m: figura(bolaTex, [0.55, 0.45, 0.36], gG), a: i * 0.4, f: i / 16 }));
const martillo = new THREE.Group(); gG.add(martillo); en(martillo);
caja([0.05, 0.05, 0.45], [0, 0, -0.15], madera, [0, 0, 0], martillo); caja([0.22, 0.1, 0.1], [0, 0, 0.1], toon([0.3, 0.3, 0.32], 0.7), [0, 0, 0], martillo);
en(null); grupoActual = null;

// ============================== SUPERFICIE (120) ==============================
const gS = enG(new THREE.Group()); mundo.add(gS);
caja([60, 70, 0.2], [XS, 20, -0.1], arena);
// cerros del desierto
for (let i = 0; i < 9; i++) piedra(XS - 26 + i * 6.5 + entre(-1, 1), entre(32, 42), -1, entre(7, 11), de(cerro), 1.4, 1, entre(0.5, 0.8));
// la boca de la mina, en un cerro a la izquierda
piedra(XS - 6.5, 15, -0.5, 6.5, cerro[1], 1.2, 0.8, 0.75);
caja([2.6, 0.6, 3.0], [XS - 6.0, 10.4, 1.5], negro);
for (const s of [-1, 1]) caja([0.3, 0.4, 3.2], [XS - 6.0 + s * 1.45, 10.1, 1.6], maderaC); caja([3.4, 0.4, 0.35], [XS - 6.0, 10.1, 3.3], maderaC);
cartel(XS - 6.0, 9.85, 3.95, 3.2, 0.55, 'MINA SAN JOSÉ', blanco, '#1e1428', 0.26);
// carpas del campamento y banderas
const carpas = [[XS - 9.5, 7.5, [0.2, 0.45, 0.8]], [XS - 2.5, 13, [0.9, 0.5, 0.1]], [XS + 9.5, 14, [0.3, 0.6, 0.3]], [XS + 3, 16, [0.8, 0.2, 0.2]]];
for (const [x, y, col] of carpas) { const m = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.8, 4), toon(col, 0.7)); m.rotation.x = Math.PI / 2; m.rotation.y = Math.PI / 4; m.position.set(x, y, 0.9); m.castShadow = true; gS.add(m); }
for (const [x, y] of [[XS - 8.2, 8.5], [XS - 3.6, 9.0], [XS + 0.8, 11.5], [XS + 6.8, 9.5], [XS + 12.5, 9.5]]) bandera(x, y, 2.8);
// la torre de sondaje
const RX = XS + 2.0, RY = 10.5, RH = 10;
for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const m = caja([0.12, 0.12, RH + 0.4], [RX + sx * 0.8, RY + sy * 0.8, RH / 2], azul, [sy * rad(-4), sx * rad(4), 0]); }
for (let z = 1.2; z < RH; z += 1.6) { for (const sy of [-1, 1]) caja([1.6 - z * 0.06, 0.06, 0.06], [RX, RY + sy * (0.8 - z * 0.035), z], azul); for (const sx of [-1, 1]) caja([0.06, 1.6 - z * 0.06, 0.06], [RX + sx * (0.8 - z * 0.035), RY, z], azul);
  caja([0.05, 0.05, 2.0], [RX, RY - (0.8 - z * 0.035), z + 0.8], azul, [0, rad(48), 0]); }
caja([4.0, 3.4, 0.4], [RX, RY, 0.2], gris); caja([1.4, 1.0, 1.0], [RX + 1.4, RY + 0.6, 0.9], amarillo);
cartel(RX + 1.4, RY + 0.08, 1.0, 1.2, 0.3, 'SONDA', negro, '#ffd23a', 0.15);
const tubo = cil(0.09, 3, [RX, RY - 0.4, 1.9], acero, 14);
const gTalS = new THREE.Group(); gS.add(gTalS); en(gTalS);
cil(0.09, 1.4, [0, 0, 0.7], acero, 14, gTalS); cil(0.16, 0.18, [0, 0, 0.09], toon([0.3, 0.3, 0.32], 0.7), 12, gTalS);
caja([0.2, 0.2, 0.06], [0, 0, 0.7], negro, [0, 0, 0], gTalS);
en(gS);
// el papel (primer plano): hoja con letras rojas a mano
const gPapel = new THREE.Group(); gS.add(gPapel); en(gPapel);
caja([1.05, 0.02, 0.72], [0, 0, 0], toon([0.97, 0.95, 0.88], 0.85), [0, 0, 0], gPapel);
for (const [txt, z] of [['Estamos bien', 0.2], ['en el refugio', 0.0], ['los 33', -0.2]]) { const t = texto(txt, 0.13, '#c81e1e', { ancho: 0.9, familia: 'mano', padre: gPapel }); t.position.set(0, -0.02, z); }
en(gS);
// la torre del rescate con su rueda y la cápsula Fénix
const FX = XS + 9.0, FY = 6.0;
for (const sx of [-1, 1]) caja([0.2, 0.2, 7.5], [FX + sx * 1.3, FY, 3.75], rojo, [0, sx * rad(-6), 0]);
caja([3.0, 0.25, 0.25], [FX, FY, 7.2], rojo); caja([2.6, 0.25, 0.25], [FX, FY, 3.6], rojo);
const rueda = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.08, 8, 28), negro); rueda.rotation.x = Math.PI / 2; rueda.position.set(FX, FY - 0.1, 7.6); gS.add(rueda);
const rayosR = new THREE.Group(); rayosR.position.copy(rueda.position); gS.add(rayosR); for (let i = 0; i < 4; i++) caja([1.55, 0.05, 0.06], [0, 0, 0], negro, [0, i * Math.PI / 4, 0], rayosR);
cil(0.012, 7, [FX, FY, 4.2], negro, 5);
caja([3.4, 3.0, 0.3], [FX, FY, 0.15], gris); cil(0.7, 0.32, [FX, FY, 0.2], negro, 20);
const gCap = new THREE.Group(); gS.add(gCap); en(gCap);
cil(0.55, 3.0, [0, 0, 1.5], blanco, 20, gCap); cil(0.57, 0.35, [0, 0, 2.6], azul, 20, gCap); cil(0.57, 0.35, [0, 0, 0.45], rojo, 20, gCap);
const cono = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.5, 20), blanco); cono.rotation.x = Math.PI / 2; cono.position.z = 3.25; gCap.add(cono);
const puertaCap = caja([0.6, 0.06, 1.5], [0, -0.53, 1.45], toon([0.75, 0.78, 0.82], 0.75), [0, 0, 0], gCap);
const tFenix = texto('FÉNIX 2', 0.18, '#1e2a5a', { ancho: 0.9, padre: gCap }); tFenix.position.set(0, -0.58, 2.25);
en(gS);
// camioneta de 2010 junto a las carpas (frente) y gente de fondo
caja([2.0, 4.2, 1.0], [XS + 13.5, 3.5, 0.9], toon([0.92, 0.92, 0.9], 0.72)); caja([1.9, 1.8, 0.8], [XS + 13.5, 4.3, 1.8], toon([0.92, 0.92, 0.9], 0.72));
caja([1.7, 0.05, 0.6], [XS + 13.5, 3.38, 1.85], toon([0.2, 0.3, 0.4], 0.8));
for (const y of [2.2, 4.9]) for (const s of [-1, 1]) { const r = cil(0.4, 0.3, [XS + 13.5 + s * 1.0, y, 0.4], negro, 16); r.rotation.y = Math.PI / 2; }
R.suelo([XS - 12, -4, XS + 14, 12], { hojas: 0, papeles: 0.02, piedras: 1.2 });
for (let i = 0; i < 18; i++) piedra(XS + entre(-12, 14), entre(2, 16), 0.05, entre(0.15, 0.45), de(cerro));
en(null); grupoActual = null;

// ============================== personajes ==============================
const pj = o => personaje({ manos: 'mano', calzado: 'bota', ...o });
const M1 = pj({ ropa: 'mameluco', sombrero: 'casco_minero', extras: ['bigote'] });                          // protagonista
const HAM = pj({ ropa: 'gris', sombrero: 'casco_minero_amarillo', extras: ['barba_negra'] });              // el que tiene hambre
const M3 = pj({ ropa: 'remera_celeste', sombrero: 'casco_minero' });
const M4 = pj({ ropa: 'buzo', sombrero: 'casco_minero_amarillo', extras: ['bigote'] });
const M5 = pj({ ropa: 'mameluco', sombrero: 'casco_minero_amarillo', extras: ['barba_bigote_gris'] });
const P1 = pj({ ropa: 'azul', sombrero: 'casco', extras: ['bigote'] });                                    // perforista
const P2 = pj({ ropa: 'mameluco', sombrero: 'casco' });
const FA = pj({ ropa: 'vestido', sombrero: 'pelo_largo_negro', manos: 'mano_clara', calzado: 'zapato' });  // familias
const FB = pj({ ropa: 'remera', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato' });
const FC = pj({ ropa: 'vestido_verde', sombrero: 'pelo_rodete_gris', manos: 'mano_clara', calzado: 'zapato' });
const NI = pj({ ropa: 'remera_celeste', sombrero: 'pelo_marron', manos: 'mano_clara', calzado: 'zapato' });
const TODOS = [M1, HAM, M3, M4, M5, P1, P2, FA, FB, FC, NI];
const oculto = { visible: false };
const anda = (t, t0, t1, a, b) => { const u = lin(t, t0, t1), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), fase = Math.hypot(x - a[0], y - a[1]) / 0.62;
  return u > 0 && u < 1 ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };
const MANO_ARRIBA = mezclar(POSES.quieto, POSES.saludo, 1);
const GOLPE = (t, f = 0) => mezclar(POSES.saludo, ACERCA, 0.5 + 0.5 * Math.sin(t * 14 + f));

// ---------- cámara ----------
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
k.shots([
  // REFUGIO: el armario abierto, el polvo del derrumbe
  S(0, [XR - 0.1, -1.6, 2.3], [XR - 0.4, F, 1.5], { des: 0.4 }),
  S(1.2, [XR - 0.6, -0.5, 2.1], [XR - 0.7, F - 0.4, 1.45], { glide: true, des: 0.6 }),
  // SUPERFICIE: la boca de la mina, las familias
  S(c[1], [XS - 3.5, -4.5, 2.2], [XS - 5.6, 10, 2.4], { cut: true, des: 0.35 }),
  S(c[1] + 1.1, [XS - 4.6, 1.2, 2.0], [XS - 5.8, 6.5, 1.8], { des: 0.5 }),
  // REFUGIO: el que tiene hambre abre la caja
  S(c[2], [XR - 0.6, -0.4, 2.2], [XR - 0.9, F, 1.6], { cut: true, des: 0.5 }),
  S(comamosT - 0.1, [XR - 0.6, 1.0, 2.0], [XR - 0.5, 4.1, 1.85], { des: 0.7 }),
  // GALERÍA: la salida tapada
  S(c[3], [XG + 0.2, -3.0, 2.2], [XG, GF, 1.8], { cut: true, des: 0.35 }),
  S(buscarT - 0.6, [XG, -0.5, 2.0], [XG, GF, 2.0], { glide: true, des: 0.5 }),
  // REFUGIO: la votación, la ración
  S(c[4], [XR + 0.3, -2.4, 2.25], [XR + 0.2, 4.2, 1.8], { cut: true, des: 0.35 }),
  S(partesT - 0.1, [XR + 1.2, 0.3, 2.0], [MX, MY + 0.6, 1.4], { des: 0.6 }),
  S(c[5], [MX + 0.2, MY - 2.2, 1.9], [MX + 0.2, MY + 0.8, 1.45], { des: 0.7 }),
  S(lecheT - 0.05, [AX + 0.2, AY - 2.0, 1.4], [AX - 0.1, AY, 0.8], { foco: 2.0, des: 1.6 }),
  S(cadaT, [MX + 0.2, MY - 2.4, 2.0], [MX + 0.2, MY + 0.4, 1.3], { des: 0.6 }),
  S(c[6], [pizarraX - 0.2, 0.2, 2.6], [pizarraX, F, PZ], { des: 0.7 }),
  S(quinT - 0.2, [pizarraX - 0.4, 1.6, 2.7], [pizarraX, F, PZ], { glide: true, foco: 3.9, des: 1.2 }),
  S(c[7], [XR - 0.3, -2.3, 2.15], [XR, 4.0, 1.6], { des: 0.35 }),
  S(ochoT - 0.1, [XR - 0.9, -0.6, 1.95], [XR - 1.2, 3.4, 1.6], { des: 0.6 }),
  // los taladros que se acercan
  S(c[8], [XR + 0.2, -2.8, 1.8], [XR, 3.6, 3.2], { des: 0.4 }),
  S(taladrosT + 0.6, [XR - 0.3, 0.0, 2.0], [XR - 0.3, 3.8, 2.1], { des: 0.6 }),
  S(c[9], [XR + 0.4, 0.4, 2.1], [XR + 0.3, 4.1, 2.0], { des: 0.6 }),
  S(c[10], [MX - 0.3, MY - 2.6, 2.05], [MX + 0.2, MY + 0.6, 1.4], { des: 0.6 }),
  S(escribenT + 0.4, [MX - 0.5, MY - 1.0, 1.55], [MX - 0.4, MY + 0.3, MZ + 0.05], { foco: 1.4, des: 1.8 }),
  S(c[11], [XR + 0.8, -1.4, 2.1], [XR + 0.9, 3.5, 1.6], { des: 0.5 }),
  S(cuentaT + 0.2, [MX + 0.8, MY - 2.0, 1.9], [MX + 1.0, MY + 0.7, 1.5], { glide: true, des: 0.7 }),
  // GALERÍA: la punta del taladro
  S(c[12], [XG + 0.2, -1.8, 1.9], [XG + 0.5, TB.y, 2.6], { cut: true, des: 0.4 }),
  S(rompeT - 0.2, [XG + 0.3, -0.6, 1.7], [XG + 0.6, TB.y, 3.0], { des: 0.5 }),
  S(c[13], [XG - 0.4, 0.6, 2.05], [XG + 0.4, TB.y, 1.6], { des: 0.5 }),
  S(papelT - 0.1, [XG + 0.2, 3.2, 1.3], [XG + 0.7, TB.y, 1.1], { foco: 1.5, des: 1.8 }),
  // SUPERFICIE: el taladro sale con el papel
  S(c[14], [RX - 1.2, RY - 6.5, 2.2], [RX, RY, 3.2], { cut: true, des: 0.35 }),
  S(saleT + 0.2, [RX - 0.6, RY - 5.0, 2.1], [RX - 0.2, RY - 0.7, 1.9], { des: 0.5 }),
  S(estamosT - 0.15, [RX - 0.6, RY - 3.6, 2.1], [RX - 0.6, RY - 2.0, 2.1], { foco: 1.6, des: 1.6 }),
  S(estamosT + 1.6, [RX - 2.2, RY - 7.5, 2.2], [RX - 2.4, RY - 2.5, 2.0], { des: 0.35 }),
  // la cápsula
  S(c[15], [FX - 0.8, FY - 7.0, 2.3], [FX, FY, 3.2], { des: 0.35 }),
  S(capsT - 0.1, [FX - 1.2, FY - 4.2, 2.0], [FX - 0.6, FY, 1.8], { des: 0.5 }),
  S(c[16], [FX - 1.5, FY - 6.0, 2.1], [FX - 1.6, FY - 1.0, 1.8], { des: 0.4 }),
  S(END - 0.3, [FX - 1.6, FY - 4.6, 2.0], [FX - 1.7, FY - 1.0, 1.8], { glide: true, des: 0.5 }),
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size, html) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px';
  if (html) { o.el.innerHTML = html; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '900px'; o.el.style.lineHeight = '1.1'; } return o; };
grande('700 M', nadieT - 0.3, c[2] - 0.1, 80, '700 METROS<br><span style="font-size:54px">COPIAPÓ, CHILE · 2010</span>');
grande('DÍA 17', diecT, rompeT + 0.4, 96);
grande('69 DÍAS', capsT - 0.6, c[16] - 0.1, 96);
tag({ text: 'Comida para 2 días', en: [AX, AY - 0.3, 2.1], off: [230, -320], from: comidaT + 0.2, to: Math.min(comerT, c[1] - 0.6) });
tag({ text: 'Cada 48 horas', en: [MX, MY, MZ + 0.2], off: [0, -340], from: cadaT, to: c[6] - 0.1 });
tag({ text: '-8 kg', en: () => HAM.punto(0, 1.95), off: [-220, -120], from: ochoT, to: c[8] - 0.1 });
tag({ text: 'Taladro', en: [XG + 0.6, TB.y, 3.4], off: [-220, -160], from: rompeT + 0.3, to: c[13] - 0.1 });

// ---------- sonidos ----------
sfx(0.05, 'thud', 0.6); sfx(0.4, 'roll', 0.35); k.sacudir(0.05, 0.08, 0.8);
sfx(comamosT - 0.3, 'clang', 0.4); sfx(c[3] + 0.2, 'roll', 0.4); sfx(buscarT, 'thud', 0.4);
sfx(votanT + 0.2, 'pop', 0.3); sfx(cuchT, 'tap', 0.4); sfx(cuchT + 0.5, 'tap', 0.4); sfx(lecheT + 0.1, 'splash', 0.25);
sfx(ochoT, 'riser', 0.3);
for (let t = taladrosT - 0.2; t < largoT + 0.6; t += 0.5) sfx(t, 'drill', 0.25 * (t < c[9] ? prog(t, taladrosT - 0.2, taladrosT + 0.8) : 1 - prog(t, c[9], largoT + 0.6)));
sfx(escribenT + 0.3, 'tap', 0.3);
for (let t = c[12] + 0.1; t < rompeT + 0.2; t += 0.45) sfx(t, 'drill', 0.35);
sfx(rompeT, 'riser_to', 0.5); sfx(rompeT + 0.05, 'boom', 0.5); k.sacudir(rompeT, 0.1, 0.6);
for (let i = 0; i < 4; i++) sfx(golpeanT + i * 0.28, 'clang', 0.55);
sfx(c[14] + 0.2, 'roll', 0.4); sfx(estamosT - 0.15, 'riser_to', 0.45); sfx(estamosT + 1.0, 'pop', 0.4);
sfx(c[15] + 0.2, 'roll', 0.4); sfx(capsT, 'clang', 0.4); sfx(salvoT, 'riser', 0.3);

// ============================== línea de tiempo ==============================
const ESTANTE_FIN = c[7];
function refugio(t) {
  // polvo del derrumbe al principio, y polvo que cae del techo cuando suenan los taladros
  polvoR.forEach((p, i) => { const u = ((t * 0.08) + p.f) % 1, k0 = 1 - prog(t, 1.5, c[1]);
    ver(p.m, k0 > 0.02, XR + p.x + 0.4 * Math.sin(t * 0.5 + i), p.y, 0.8 + 2.6 * u, 1.4 + 0.6 * u, 1.4 + 0.6 * u, 0.5 * k0); });
  const tal = t > taladrosT - 0.2 && t < largoT + 0.5 ? 1 - prog(t, c[9], largoT + 0.5) : 0;
  caidaR.forEach((p, i) => { const u = ((t * 0.9) + p.f) % 1; ver(p.m, tal > 0.05, XR + p.x, p.y, ALTO - 0.3 - 3.5 * u, 0.12, 0.35, 0.7 * tal); });
  // puertas del armario abiertas; las latas y la leche se van acabando
  puertasA.forEach((g, i) => { g.rotation.z = (i ? -1 : 1) * rad(100); });
  const quedan = t < partesT ? 1 : lerp(1, 0.25, lin(t, partesT, ESTANTE_FIN)) - (t > c[11] ? 0.15 : 0);
  latasA.forEach((l, i) => { l.visible = i / latasA.length < quedan; });
  lechesA.forEach((l, i) => { l.visible = i / lechesA.length < quedan + 0.1; });
  // rayas de los días
  const dias = t < c[6] ? 2 : t < c[7] ? Math.round(lerp(2, 9, lin(t, c[6], c[7] + 1.5))) : t < c[12] ? Math.round(lerp(9, 16, lin(t, c[7], c[12]))) : 17;
  rayas.forEach((r, i) => { r.visible = i < dias; });
  // vasitos (aparecen al repartir) y la cuchara
  const reparto = t > c[4] + 0.3;
  vasos.forEach((v, i) => { v.visible = reparto && t > partesT - 0.2 + i * 0.025; });
  const sirve = t > cuchT - 0.3 && t < c[6];
  cuchara.visible = sirve || (t > cuentaT - 0.2 && t < c[12]);
  const ix = (Math.floor((t - cuchT) * 1.6) % 11 + 11) % 11, sube = Math.abs(Math.sin((t - cuchT) * Math.PI * 1.6));
  cuchara.position.set(MX - 1.25 + ix * 0.25, MY - 0.32, MZ + 0.1 + 0.15 * sube); cuchara.rotation.set(0, 0.9, 0);
  papeles.forEach((p, i) => { p.visible = t > escribenT + i * 0.3; });

  // ---- personajes ----
  // posiciones: armario a la izquierda, mesa a la derecha
  if (t < c[4]) {                                       // antes de votar: alrededor del armario
    const abre = t > c[2];
    HAM.posar(vivo({ x: XR - 0.9, y: 4.0, cara: abre ? (t > comamosT ? 'feliz' : 'canchero') : 'sorpresa', brazos: abre ? (t > comamosT ? MANO_ARRIBA : ACERCA) : ARRIBA,
      alto: t > comamosT ? hop(t, comamosT, 0.1, 0.35) : 0 }, t, 1));
    const hl = manoMundo(HAM, abre && t > comamosT ? MANO_ARRIBA : ACERCA);
    latAbierta.position.set(...(abre ? [hl.x, hl.y - 0.06, hl.z - 0.05] : [MX + 1.05, MY + 0.15, MZ]));
    M1.posar(vivo({ x: XR + 0.1, y: 4.0, cara: t > c[2] ? 'serio' : 'sorpresa', brazos: t < c[1] ? TAPA : 'quieto' }, t, 0));
    M3.posar(true ? oculto : vivo({ x: XR - 0.3, y: 5.2, cara: t > comamosT ? 'feliz' : 'sorpresa', brazos: t > comamosT ? ARRIBA : 'quieto' }, t, 2));
    M4.posar(true ? oculto : vivo({ x: XR + 1.0, y: 4.6, cara: 'triste', brazos: t < c[1] ? TAPA : 'quieto' }, t, 3));
    M5.posar(oculto);
    return;
  }
  latAbierta.position.set(MX + 1.05, MY + 0.15, MZ);
  if (t < c[8]) {                                       // la votación y la ración
    const vota = t > votanT - 0.1 && t < c[5];
    M1.posar(vivo({ x: XR - 0.1, y: 3.5, cara: 'serio', brazos: vota ? MANO_ARRIBA : (t > c[5] ? ACERCA : 'quieto') }, t, 0));
    M3.posar(t > lecheT - 0.3 && t < cadaT + 0.1 ? oculto : vivo({ x: XR - 1.9, y: 4.6, cara: vota ? 'serio' : 'neutro', brazos: vota && t > votanT + 0.2 ? MANO_ARRIBA : 'quieto' }, t, 2));
    M4.posar(vivo({ x: MX - 0.55, y: MY + 1.3, cara: 'serio', brazos: vota && t > votanT + 0.35 ? MANO_ARRIBA : 'quieto', alto: t > c[5] ? -0.48 : 0 }, t, 3));
    M5.posar(vivo({ x: MX + 0.55, y: MY + 1.35, cara: t > c[7] ? 'triste' : 'serio', brazos: vota && t > votanT + 0.5 ? MANO_ARRIBA : 'quieto', alto: t > c[5] ? -0.48 : 0 }, t, 4));
    const tarde = t > votanT + 0.7;
    HAM.posar(vivo({ x: XR - 1.3, y: 3.2, cara: t > c[7] ? 'triste' : (vota ? (tarde ? 'serio' : 'enojado') : 'neutro'), brazos: vota && tarde ? MANO_ARRIBA : (t > ochoT ? TAPA : 'quieto') }, t, 1));
    return;
  }
  if (t < c[10]) {                                      // los taladros: miran el techo
    const oye = t < c[9], up = oye ? ARRIBA : TAPA;
    [[M1, XR - 0.3, 3.4], [HAM, XR - 1.6, 4.0], [M3, XR + 0.9, 3.7], [M4, XR + 1.9, 3.3], [M5, XR + 30, 4.7]].forEach(([P, x, y], i) =>
      P.posar(vivo({ x, y, cara: oye ? (t > taladrosT + 0.3 ? 'feliz' : 'sorpresa') : 'triste', brazos: i % 2 ? (oye ? POSES.senala : TAPA) : up, alto: oye ? hop(t, taladrosT + 0.2 + i * 0.1, 0.12, 0.35) : 0 }, t, i)));
    return;
  }
  // las cartas y la cuenta
  const escribe = t < c[11];
  M3.posar(vivo({ x: MX - 0.6, y: MY + 1.25, alto: -0.48, cara: 'serio', brazos: mezclar(ACERCA, POSES.quieto, 0.3 + 0.3 * Math.sin(t * 8)) }, t, 2));
  M4.posar(oculto);
  M1.posar(vivo({ x: XR - 0.6, y: 3.4, cara: escribe ? 'serio' : 'sonrisa', brazos: escribe ? 'jarras' : 'quieto' }, t, 0));
  HAM.posar(vivo({ x: XR + 2.2, y: 3.5, cara: escribe ? 'triste' : 'serio', brazos: escribe ? 'quieto' : mezclar(ACERCA, POSES.quieto, 0.5 + 0.5 * Math.sin(t * 6)) }, t, 1));
  M5.posar(vivo({ x: XR - 1.5, y: 4.4, cara: 'neutro', brazos: 'quieto' }, t, 4));
  if (!escribe) { cuchara.position.set(MX + 1.05 - 0.45 * Math.abs(Math.sin(t * 4)), MY - 0.15, MZ + 0.15 + 0.1 * Math.abs(Math.sin(t * 4))); }
}

function galeria(t) {
  const fin = t >= c[12]; gSal.visible = !fin;
  // el derrumbe: polvo flotando
  polvoG.forEach((p, i) => { const u = ((t * 0.07) + p.f) % 1; const on = !fin || t > rompeT;
    const kk = fin ? 1 - prog(t, rompeT + 1.0, c[13] + 1.5) : 0.6;
    ver(p.m, on && kk > 0.02, XG + (fin ? 0.6 + Math.cos(p.a) * 1.6 * u : Math.sin(p.a * 3) * 2.6), fin ? TB.y - 0.6 + Math.sin(p.a) * u : GF - 1.2 - u * 2, fin ? 2.6 - 1.5 * u : 0.6 + 2.4 * u, 0.9 + u, 0.9 + u, (fin ? 0.22 : 0.5) * kk); });
  // el taladro baja desde el techo y rompe
  const baja = fin ? prog(t, c[12] + 0.2, rompeT + 0.1) : 0;
  gTal.visible = fin; gTal.position.set(TB.x + 0.3, TB.y, lerp(GH + 0.4, 1.55, baja));
  gTal.rotation.z = t * 9 * (t < golpeanT ? 1 : 0);
  cinta.visible = notaT.visible = t > papelT + 0.1;
  escombros.forEach((e, i) => { const u = (t - rompeT) / 0.9; e.m.visible = fin && u > 0; if (!e.m.visible) return; const uu = Math.min(u, 1);
    e.m.position.set(TB.x + 0.3 + Math.cos(e.a) * 0.9 * uu, TB.y + Math.sin(e.a) * 0.6 * uu, Math.max(0.1, GH - 0.2 - 4.2 * uu * uu * e.v)); });
  // personajes
  if (!fin) {
    M1.posar(vivo({ x: XG - 0.9, y: 3.6, cara: 'serio', brazos: t > buscarT - 0.6 ? TAPA : POSES.senala }, t, 0));
    M3.posar(vivo({ x: XG + 0.9, y: 3.9, cara: 'triste', brazos: 'quieto' }, t, 2));
    martillo.visible = false; return;
  }
  const llegan = t > rompeT;
  M1.posar(vivo(llegan ? { ...anda(t, rompeT, rompeT + 0.8, [XG - 0.9, 3.4], [XG - 0.3, 4.0]), cara: 'feliz', brazos: t > golpeanT ? GOLPE(t) : ARRIBA } : { x: XG - 0.9, y: 3.4, cara: 'sorpresa', brazos: ARRIBA }, t, 0));
  HAM.posar(vivo(llegan ? { ...anda(t, rompeT + 0.2, rompeT + 1.0, [XG + 1.3, 3.4], [XG + 1.2, 4.2]), cara: 'feliz', brazos: t > papelT ? ACERCA : ARRIBA } : { x: XG + 1.3, y: 3.4, cara: 'sorpresa', brazos: ARRIBA }, t, 1));
  M3.posar(vivo({ x: XG - 1.4, y: 5.2, cara: llegan ? 'feliz' : 'sorpresa', brazos: ARRIBA, alto: hop(t, rompeT + 0.3, 0.15, 0.4) }, t, 2));
  M4.posar(vivo({ x: XG + 1.9, y: 5.3, cara: llegan ? 'feliz' : 'sorpresa', brazos: TAPA }, t, 3));
  const golpe = t > golpeanT && t < papelT; martillo.visible = golpe || (t > golpeanT - 0.2 && t < c[14]);
  const br = t > golpeanT ? GOLPE(t) : ARRIBA, h = manoMundo(M1, br); martillo.position.set(h.x, h.y - 0.05, h.z); martillo.rotation.x = -0.8;
}

function superficie(t) {
  rayosR.rotation.y = t > c[15] ? (t - c[15]) * 3 : 0; rueda.rotation.y = 0;
  // el taladro sube con el papel
  const subeT = prog(t, c[14] - 0.1, saleT + 0.4);
  gTalS.visible = t >= c[14] - 0.2; gTalS.position.set(RX, RY - 0.4, lerp(0.2, 1.4, subeT));
  // el papel en primer plano, en la mano del perforista
  const lee = t > estamosT - 0.3 && t < estamosT + 1.6;
  gPapel.visible = lee; gPapel.position.set(RX - 0.6, RY - 2.0, 2.1); gPapel.rotation.set(rad(-8), 0, 0.04 * Math.sin(t * 3)); gPapel.scale.setScalar(popIn(t, estamosT - 0.3, estamosT + 1.6, 0.3));
  // la cápsula sube
  const capSube = prog(t, c[15] - 0.2, capsT + 0.2);
  gCap.position.set(FX, FY, lerp(-3.4, 0.35, capSube)); puertaCap.position.y = t > capsT + 0.4 ? -0.53 - 0.3 : -0.53; puertaCap.position.x = t > capsT + 0.4 ? 0.62 : 0;
  // personajes
  if (t < c[2]) {                                       // las familias esperan en la boca de la mina
    FA.posar(vivo({ x: XS - 6.8, y: 6.3, cara: 'triste', brazos: TAPA }, t, 7));
    FB.posar(vivo({ x: XS - 4.4, y: 5.6, cara: 'serio', brazos: 'quieto' }, t, 8));
    FC.posar(vivo({ x: XS - 7.9, y: 7.6, cara: 'triste', brazos: 'quieto' }, t, 9));
    NI.posar(vivo({ x: XS - 5.6, y: 5.2, cara: 'triste', escala: 0.5 }, t, 10));
    return;
  }
  if (t < c[15]) {                                      // el papel
    const ok = t > estamosT + 0.4;
    P1.posar(vivo({ x: RX - 1.1, y: RY - 1.3, cara: ok ? 'feliz' : 'sorpresa', brazos: ok ? ARRIBA : ACERCA, alto: ok ? hop(t, estamosT + 0.5, 0.15, 0.4) : 0 }, t, 5));
    P2.posar(vivo({ x: RX + 0.8, y: RY - 1.6, cara: ok ? 'feliz' : 'serio', brazos: ok ? ARRIBA : 'quieto', alto: ok ? hop(t, estamosT + 0.6, 0.15, 0.4) : 0 }, t, 6));
    FA.posar(vivo({ x: RX - 3.4, y: RY - 2.6, cara: ok ? 'feliz' : 'sorpresa', brazos: ok ? ARRIBA : TAPA, alto: ok ? hop(t, estamosT + 0.7, 0.18, 0.4) : 0 }, t, 7));
    FB.posar(vivo({ x: RX - 3.6, y: RY - 1.6, cara: ok ? 'feliz' : 'serio', brazos: ok ? ARRIBA : 'quieto' }, t, 8));
    NI.posar(vivo({ x: RX - 2.6, y: RY - 3.3, cara: ok ? 'feliz' : 'sorpresa', escala: 0.5, alto: ok ? hop(t, estamosT + 0.8, 0.2, 0.4) : 0 }, t, 10));
    return;
  }
  // el rescate: el minero sale de la cápsula y lo esperan
  const sale = t > capsT + 0.5;
  M1.posar(sale ? vivo({ ...anda(t, capsT + 0.5, capsT + 1.6, [FX + 0.1, FY - 0.9], [FX - 1.3, FY - 1.4]), cara: 'feliz', brazos: ARRIBA }, t, 0) : oculto);
  HAM.posar(t > c[16] - 0.2 ? vivo({ x: FX - 2.5, y: FY - 1.2, cara: 'feliz', brazos: t > salvoT ? 'saludo' : ARRIBA }, t, 1) : oculto);
  FA.posar(oculto);
  NI.posar(vivo({ x: FX - 1.9, y: FY - 1.6, cara: 'feliz', escala: 0.5, alto: hop(t, capsT + 0.7, 0.2, 0.4) }, t, 10));
  P1.posar(vivo({ x: FX + 1.3, y: FY - 1.0, cara: 'sonrisa', brazos: 'jarras' }, t, 5));
}

k.run(t => {
  const x = camera.position.x, on = X => Math.abs(x - X) < 30;
  TODOS.forEach(p => p.posar(oculto));
  gR.visible = on(XR); gG.visible = on(XG); gS.visible = on(XS);
  if (on(XR)) refugio(t);
  if (on(XG)) galeria(t);
  if (on(XS)) superficie(t);
});
