// "Una CORRIENTE lo arrastró mar adentro… y lo único que podía ahogarlo era nadar hacia la orilla" (faceless, lote l2d-2).
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo (el mar), z arriba.
// Un solo decorado, PLAYA (0): la arena (y < 0), el mar (y > 0) con olas que rompen a los costados y, en el medio
// (x de -2,2 a 2,2), la franja tranquila y oscura de la corriente, con espuma que se va mar adentro.
// El nadador (remera naranja), su amigo en la arena (camisa, rancho de paja y anteojos), una mujer y un chico en la franja.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, back, popIn, hop, settle, vivo, camina, ARRIBA, TAPA, ENCOGE, SENALA_IZQ } from '/lib/look2d_kit.js';

const k = await montar('resaca');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, texto, traer, personaje, en } = L;
const azar = rng(41), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WZ = 0.02;                                       // nivel del agua
const RX = 0, RW = 4.4;                                // la franja de la corriente: centro y ancho

// ---------- tiempos ----------
const orillaT = at('orilla', c[0]);
const tranqT = at('tranquilo', c[1]);
const nadaT = at('nada', c[2]), cercaT = at('cerquita', c[2]);
const rioT = at('rio', c[3]), afueraT = at('afuera', c[3]);
const vuelveT = at('vuelve', c[4]);
const fuerzasT = at('fuerzas', c[5]);
const alejaT = at('aleja', c[6]);
const dosT = at('dos', c[7]), olimpT = at('olimpico', c[7]);
const ardenT = at('arden', c[8]), tragarT = at('tragar', c[8]);
const dificilT = at('dificil', c[9]), pelearT = at('pelear', c[9]);
const espaldasT = at('espaldas', c[10]), floT = at('flota', c[10]), hundeT = at('hunde', c[10]), arrastraT = at('arrastra', c[10]);
const costadoT = at('costado', c[11]), paraleloT = at('paralelo', c[11]);
const angostoT = at('angosto', c[12]), cintaT = at('cinta', c[12]);
const brazadasT = at('brazadas', c[13]), olasT = at('olas', c[13]), arenaT = at('arena', c[13]);
const yaT = at('ya', c[14]), sacaT = at('saca', c[14]);
const marT = at('mar', c[15]), orilla2T = at('orilla', c[15] + 1.0);

// ---------- materiales ----------
const [arena, revoque0, revoque1, revoque2, vereda, tablas, ladrillo] = await Promise.all([
  L.pbr('beige_wall_001', 0.45, [2.1, 1.75, 1.2]), L.pbr('beige_wall_001', 0.25, [1.9, 1.6, 1.15]), L.pbr('beige_wall_001', 0.25, [1.3, 1.6, 1.5]),
  L.pbr('beige_wall_001', 0.25, [1.9, 1.3, 1.1]), L.pbr('asphalt_02', 0.25, [1.05, 1.0, 0.95]), L.pbr('brown_planks_05', 0.4), L.pbr('brick_wall_001', 0.3, [1.7, 1.45, 1.3])]);
const revoque = [revoque0, revoque1, revoque2];
const vidrio = liso([0.03, 0.04, 0.05], 0.06, [0.55, 0.80, 1.0], 0.35), marco = liso([0.10, 0.16, 0.14], 0.5);
const agua = toon([0.10, 0.46, 0.66], 0.9), aguaLejos = toon([0.07, 0.36, 0.58], 0.9), aguaRio = toon([0.07, 0.30, 0.42], 0.9), orillaMoj = toon([0.62, 0.52, 0.36], 0.85);
const cresta = toon([0.30, 0.68, 0.84], 0.85), espumaM = toon([0.97, 0.98, 1.0], 0.92), blanco = toon([0.96, 0.96, 0.94], 0.85);
const madera = toon([0.55, 0.38, 0.22], 0.7), rojo = toon([0.90, 0.16, 0.12], 0.72), amarillo = toon([1.0, 0.80, 0.10], 0.75), verde = toon([0.20, 0.55, 0.22], 0.7);
const tronco = toon([0.45, 0.32, 0.20], 0.65), hojaPalma = toon([0.22, 0.58, 0.16], 0.7), flecha = toon([1.0, 0.84, 0.10], 0.9);
await Promise.all([L.cargarPiezas(), L.cargarObjetos(['Barrel_01', 'wooden_crate_01', 'metal_trash_can', 'wooden_bucket_01'])]);

const { bolaTex, figura, ver, manoMundo } = efectos(L);
const { arbol, HOJA, copas } = decorado(L, { marco, vidrio, repisa: ladrillo });

// ============================== PLAYA ==============================
const gPlaya = en(new THREE.Group()); mundo.add(gPlaya);
// arena (hasta y = 0) y orilla mojada
caja([140, 60, 0.2], [0, -30, -0.1], arena);
caja([140, 1.6, 0.02], [0, -0.6, 0.005], orillaMoj).receiveShadow = true;
// el mar: cerca más claro, lejos más oscuro; la franja de la corriente más oscura y turbia
caja([400, 40, 0.1], [0, 20, WZ - 0.05], agua);
caja([600, 400, 0.1], [0, 240, WZ - 0.06], aguaLejos);
const rio = caja([RW, 34, 0.02], [RX, 17.5, WZ + 0.004], aguaRio);
for (const s of [-1, 1]) caja([0.6, 34, 0.02], [RX + s * (RW / 2 + 0.2), 17.5, WZ + 0.002], toon([0.13, 0.40, 0.52], 0.9));
// olas: crestas que avanzan hacia la orilla y rompen a los costados; en la franja no rompe nada
const OLA_L = 36, OLAS = [];
for (let i = 0; i < 6; i++) {
  const g = new THREE.Group(); gPlaya.add(g); en(g);
  for (const s of [-1, 1]) {
    const x = RX + s * (RW / 2 + 0.5 + OLA_L / 2);
    caja([OLA_L, 0.7, 0.16], [x, 0.25, WZ + 0.05], cresta);
    caja([OLA_L, 0.38, 0.08], [x, -0.05, WZ + 0.12], espumaM);
    for (let j = 0; j < 14; j++) caja([entre(0.4, 1.2), entre(0.15, 0.3), 0.05], [x + entre(-OLA_L / 2, OLA_L / 2), entre(-0.45, -0.25), WZ + 0.08], espumaM);
    caja([1.2, 0.5, 0.1], [RX + s * (RW / 2 + 0.6), 0.1, WZ + 0.07], cresta);         // la punta de la ola, que se achica
  }
  en(gPlaya); OLAS.push({ g, f: i / 6 });
}
// espuma suelta en la franja, que se va mar adentro
const espumaRio = Array.from({ length: 34 }, () => { const m = caja([entre(0.2, 0.5), entre(0.1, 0.2), 0.03], [0, 0, WZ + 0.03], espumaM); m.castShadow = false;
  m.userData = { x: RX + entre(-RW / 2 + 0.4, RW / 2 - 0.4), y0: entre(0, 30), v: entre(1.0, 1.5) }; return m; });
// flechas pintadas sobre el agua (frase 5): a los costados entran, en el medio salen
const flechaGeo = (() => { const s = new THREE.Shape(); s.moveTo(-0.22, -0.8); s.lineTo(0.22, -0.8); s.lineTo(0.22, 0.1); s.lineTo(0.55, 0.1); s.lineTo(0, 0.85); s.lineTo(-0.55, 0.1); s.lineTo(-0.22, 0.1); s.closePath(); return new THREE.ShapeGeometry(s); })();
const flechas = [];
for (const [x, y, dir] of [[-7, 9, -1], [-11, 13, -1], [7, 9, -1], [11, 13, -1], [-8.5, 4.5, -1], [8.5, 4.5, -1], [RX, 4, 1], [RX, 9, 1], [RX, 14, 1], [RX, 19, 1]]) {
  const m = new THREE.Mesh(flechaGeo, flecha); m.position.set(x, y, WZ + 0.15); m.rotation.z = dir > 0 ? 0 : Math.PI; m.scale.setScalar(1.6);
  m.userData = { x, y, dir, f: flechas.length }; m.visible = false; gPlaya.add(m); flechas.push(m);
}
// sombrillas y toallas
const sombrilla = (x, y, mats) => { cil(0.04, 2.3, [x, y, 1.15], blanco, 8);
  for (let i = 0; i < 8; i++) { const g = new THREE.ConeGeometry(1.25, 0.55, 3, 1, true, i * Math.PI / 4, Math.PI / 4); g.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(g, mats[i % 2]); m.position.set(x, y, 2.35); m.castShadow = true; gPlaya.add(m); } };
sombrilla(-7.5, -4.0, [rojo, blanco]); sombrilla(-13, -6.5, [amarillo, blanco]); sombrilla(6.5, -6.5, [toon([0.15, 0.45, 0.85], 0.75), blanco]); sombrilla(15, -3.5, [verde, blanco]);
caja([1.0, 1.9, 0.03], [-6.8, -4.3, 0.02], toon([0.15, 0.45, 0.85], 0.8)); caja([1.0, 1.9, 0.03], [-8.4, -3.6, 0.02], amarillo, [0, 0, rad(12)]);
caja([1.0, 1.9, 0.03], [7.1, -6.0, 0.02], rojo, [0, 0, rad(-8)]); caja([1.0, 1.9, 0.03], [-12.4, -6.9, 0.02], verde);
traer('wooden_bucket_01', [3.9, -1.9, 0.0], 0.4, 0.8); traer('metal_trash_can', [-3.5, -8.5, 0.0], 0.3);
// castillo de arena del chico
const castillo = new THREE.Group(); gPlaya.add(castillo); en(castillo);
const arenaT2 = toon([0.88, 0.72, 0.46], 0.7);
caja([0.9, 0.9, 0.35], [4.6, -2.4, 0.17], arenaT2); for (const [dx, dy] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) cil(0.14, 0.6, [4.6 + dx, -2.4 + dy, 0.3], arenaT2, 10);
en(gPlaya);
// la torre del guardavidas (vacía), con bandera
for (const [dx, dy] of [[-0.7, -0.6], [0.7, -0.6], [-0.7, 0.6], [0.7, 0.6]]) cil(0.07, 2.2, [10.5 + dx, -4.5 + dy, 1.1], madera, 8);
caja([1.8, 1.6, 0.1], [10.5, -4.5, 2.2], tablas); caja([1.8, 0.08, 0.6], [10.5, -5.28, 2.55], tablas); caja([2.0, 1.8, 0.1], [10.5, -4.5, 3.6], rojo);
for (const [dx, dy] of [[-0.85, -0.75], [0.85, -0.75], [-0.85, 0.75], [0.85, 0.75]]) cil(0.04, 1.4, [10.5 + dx, -4.5 + dy, 2.9], madera, 6);
for (let i = 0; i < 5; i++) caja([0.8, 0.08, 0.05], [10.5, -5.6 - i * 0.25, 1.9 - i * 0.42], madera);
cil(0.03, 1.8, [11.3, -3.8, 4.4], blanco, 6); const bandera = caja([0.7, 0.03, 0.45], [11.65, -3.8, 5.05], rojo);
// rambla y edificios del fondo (se ven cuando la cámara mira hacia la arena)
caja([140, 1.0, 0.9], [0, -17, 0.45], vereda); caja([140, 8, 0.2], [0, -21.5, 0.9], vereda);
for (let i = 0; i < 12; i++) { const x = -44 + i * 8, h = entre(7, 13), w = entre(6.5, 7.6);
  caja([w, 6, h], [x, -29, h / 2 + 0.9], revoque[i % 3]); caja([w + 0.3, 6.3, 0.4], [x, -29, h + 1.0], ladrillo);
  for (let f = 0; f < Math.floor(h / 2.6); f++) for (const dx of [-w / 4, w / 4]) { caja([1.3, 0.1, 1.5], [x + dx, -25.96, 2.6 + f * 2.6], marco); caja([1.1, 0.12, 1.3], [x + dx, -25.92, 2.6 + f * 2.6], vidrio); } }
// palmeras
const palmas = [];
const palmera = (x, y, alto) => { const pts = [V(x, y, 0), V(x + 0.3, y, alto * 0.5), V(x + 0.7, y, alto)];
  const tr = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.18, 8), tronco); tr.castShadow = true; gPlaya.add(tr);
  const cop = new THREE.Group(); cop.position.set(x + 0.7, y, alto); gPlaya.add(cop);
  for (let i = 0; i < 7; i++) { const h = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 0.06).translate(1.3, 0, 0), hojaPalma); h.castShadow = true;
    h.rotation.set(0, rad(28), i * 2 * Math.PI / 7, 'ZYX'); cop.add(h); }
  palmas.push({ cop, f: entre(0, 6) }); };
for (const [x, y, a] of [[-18, -14, 7.5], [-10, -15, 8.5], [-2, -14.5, 7.2], [9, -15, 8.0], [17, -14, 7.6], [25, -15, 8.3], [-26, -15, 8.0]]) palmera(x, y, a);
// chispas de agua (salpicones) y burbujas de tragar agua
const salp = Array.from({ length: 16 }, (_, i) => ({ m: figura(bolaTex, [1.6, 1.8, 2.0], gPlaya), a: i * 1.7, v: entre(0.6, 1.3) }));
const gotasCara = Array.from({ length: 6 }, (_, i) => ({ m: figura(bolaTex, [0.9, 1.4, 2.0], gPlaya), a: i * 1.1 }));
// boya con cifra (frase 8): la velocidad pintada en una boya que pasa de largo
const boya = new THREE.Group(); gPlaya.add(boya); en(boya);
const boyaCuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 12), rojo); boyaCuerpo.scale.z = 0.7; boyaCuerpo.castShadow = true; boya.add(boyaCuerpo);
cil(0.05, 0.9, [0, 0, 0.6], blanco, 8); caja([0.5, 0.04, 0.35], [0.26, 0, 1.0], amarillo);
en(null);

// ============================== personajes ==============================
const P = personaje({ ropa: 'remera', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato' });        // el nadador
const contP = mundo.children.slice(-2);
P.raiz.rotation.order = 'ZXY';
const A = personaje({ ropa: 'camisa', sombrero: 'canotier', extras: ['anteojos', 'bigote'], manos: 'mano_clara', calzado: 'zapato_marron' });   // el amigo
const B = personaje({ ropa: 'vestido', sombrero: 'pelo_largo_rubio', manos: 'mano_clara', calzado: 'zapato' });  // la mujer en la franja
const contB = mundo.children.slice(-2);
const K = personaje({ ropa: 'remera_celeste', sombrero: 'pelo_marron', manos: 'mano_clara', calzado: 'zapato', escala: 0.52 });   // el chico
const contK = mundo.children.slice(-2);
const AX = -3.4, AY = -1.9;                           // el amigo, en la arena
const AW = -1.6;                                     // altura del nadador en el agua (solo asoman cabeza y hombros)
const brazo = (a, b, u) => a.map((p, j) => [lerp(p[0], b[0][j][0], u), lerp(p[1], b[0][j][1], u)]);
const ABAJO = [[[-0.27, 1.02], [-0.50, 0.70], [-0.62, 0.42]], [[0.27, 1.02], [0.50, 0.70], [0.62, 0.42]]];
/** Brazos de crol: uno arriba y otro abajo, alternados. vel = brazadas por segundo. */
const crol = (t, vel, f = 0) => [0, 1].map(i => { const u = 0.5 + 0.5 * Math.sin((t * vel + f) * 2 * Math.PI + i * Math.PI);
  return ABAJO[i].map((p, j) => [lerp(p[0], ARRIBA[i][j][0], u), lerp(p[1], ARRIBA[i][j][1], u)]); });
const crolArriba = (t, vel, f = 0) => [0, 1].map(i => 0.5 + 0.5 * Math.sin((t * vel + f) * 2 * Math.PI + i * Math.PI));

// por dónde anda el nadador
const Y0 = 7.0;                                        // arranca a 7 m de la orilla
const S0 = c[5], S1 = c[8];                            // nada derecho, y la orilla se aleja
const F0 = espaldasT - 0.2, F1 = c[11];                // flota
const C0 = c[11] + 0.3, C1 = c[13] + 0.2, CX1 = 6.2;   // nada de costado
const O0 = olasT - 0.3, O1 = arenaT + 0.6;             // la ola lo lleva a la orilla
const YC = 15.5;
function nadador(t) {
  if (t < S0) return { x: RX + 0.2, y: Y0 + 1.4 * prog(t, 0, S0), modo: t < c[3] ? 'crol' : 'mira' };
  if (t < S1) return { x: RX + 0.2, y: lerp(Y0 + 1.4, 12.0, lin(t, S0, S1)), modo: 'crol' };
  if (t < F0) return { x: RX + 0.2, y: lerp(12.0, 13.6, lin(t, S1, F0)), modo: 'cansado' };
  if (t < C0) return { x: RX + 0.2, y: lerp(13.6, YC, lin(t, F0, C0)), modo: t < F1 ? 'flota' : 'mira' };
  if (t < O0) { const u = lin(t, C0, C1); return { x: lerp(RX + 0.2, CX1, u), y: YC + 0.4 * u, modo: 'crol' }; }
  if (t < O1) { const u = lin(t, O0, O1); return { x: lerp(CX1, CX1 + 0.6, u), y: lerp(YC + 0.4, 1.2, u * u * (3 - 2 * u)), modo: 'ola' }; }
  const u = lin(t, O1, O1 + 2.2); return { x: CX1 + 0.6 - 0.3 * u, y: lerp(1.2, -1.6, u), modo: 'sale' };
}

// ---------- cámara ----------
const np = t => nadador(t);
const enAgua = (t, dz = 0.9) => { const n = np(t); return [n.x, n.y, dz]; };
const detras = (t, dx, dy, z) => { const n = np(t); return [n.x + dx, n.y + dy, z]; };
k.shots([
  { t: 0, pos: detras(0, 1.3, -2.9, 1.45), look: enAgua(0, 0.6), des: 0.5 },
  { t: 1.4, pos: detras(1.4, -0.9, -2.4, 1.1), look: enAgua(1.4, 0.7), des: 0.6 },
  { t: orillaT - 0.3, pos: detras(orillaT, 0.4, 4.0, 1.5), look: [AX + 1.5, AY, 0.9], des: 0.4 },
  { t: c[1], pos: [9, -12, 15], look: [RX, 9, 0], des: 0.3 },
  { t: tranqT - 0.2, pos: [3.5, -9, 9], look: [RX, 7, 0], des: 0.3, glide: true },
  { t: c[2], pos: [AX + 0.8, AY - 4.0, 2.1], look: [AX, AY, 1.85], des: 0.45 },
  { t: nadaT, pos: [AX + 0.5, AY - 2.6, 2.0], look: [AX + 0.3, AY, 1.9], des: 0.5 },
  { t: cercaT - 0.1, pos: [AX - 1.6, AY - 3.2, 2.3], look: enAgua(cercaT, 0.6), des: 0.35 },
  { t: c[3], pos: detras(c[3], 2.2, -4.0, 2.4), look: enAgua(c[3], 0.6), des: 0.4 },
  { t: rioT - 0.1, pos: [RX + 4.0, 2.0, 3.2], look: [RX, 9.0, 0.2], des: 0.35 },
  { t: afueraT, pos: [RX + 2.0, 3.0, 2.6], look: [RX, 12.0, 0.3], des: 0.35, glide: true },
  { t: c[4], pos: [0, -14, 20], look: [0, 10, 0], des: 0.3 },
  { t: vuelveT - 0.3, pos: [0, -6, 16], look: [0, 11, 0], des: 0.3, glide: true },
  { t: c[5], pos: detras(c[5], -1.4, -3.2, 1.4), look: enAgua(c[5], 0.9), des: 0.5 },
  { t: fuerzasT - 0.3, pos: detras(fuerzasT, 0.6, -1.9, 1.05), look: enAgua(fuerzasT, 0.95), des: 0.7 },
  { t: c[6], pos: detras(c[6], 0.3, 2.5, 1.3), look: [0, -3, 0.9], foco: 2.6, des: 0.6 },
  { t: alejaT, pos: detras(alejaT + 1.2, 0.3, 2.5, 1.3), look: [0, -3, 0.9], foco: 2.6, des: 0.6, glide: true },
  { t: c[7], pos: detras(c[7], 3.2, -3.6, 1.8), look: enAgua(c[7], 0.6), des: 0.4 },
  { t: dosT + 0.4, pos: detras(dosT + 0.4, -2.6, -3.0, 1.6), look: enAgua(dosT + 0.4, 0.6), des: 0.4 },
  { t: olimpT - 0.5, pos: detras(olimpT, 1.0, -6.5, 3.4), look: enAgua(olimpT, 0.3), des: 0.35 },
  { t: c[8], pos: detras(c[8], 0.5, -2.0, 1.0), look: enAgua(c[8], 0.85), des: 0.7 },
  { t: tragarT - 0.2, pos: detras(tragarT, -0.7, -1.5, 0.9), look: enAgua(tragarT, 0.75), des: 0.8 },
  { t: c[9], pos: detras(c[9], 2.5, -4.5, 2.2), look: enAgua(c[9], 0.5), des: 0.4 },
  { t: dificilT, pos: detras(dificilT, 0.4, -2.2, 1.1), look: enAgua(dificilT, 0.85), des: 0.6 },
  { t: c[10], pos: detras(c[10], 0.8, -5.0, 1.8), look: detras(c[10], 0.2, 0, 0.4), des: 0.45 },
  { t: floT + 0.2, pos: detras(floT, -0.6, -4.8, 1.3), look: detras(floT, 0.0, 0, 0.25), des: 0.5, glide: true },
  { t: hundeT - 0.2, pos: detras(hundeT, 2.0, -5.0, 2.4), look: detras(hundeT, 0.0, 0, 0.2), des: 0.4 },
  { t: c[11], pos: detras(c[11] + 0.5, 0.0, -4.2, 1.6), look: enAgua(c[11] + 0.5, 0.6), des: 0.45 },
  { t: paraleloT, pos: detras(paraleloT, 0.0, -4.2, 1.6), look: enAgua(paraleloT, 0.6), des: 0.45, glide: true },
  { t: c[12] - 0.05, pos: detras(c[12] - 0.05, 0.0, -4.2, 1.6), look: enAgua(c[12] - 0.05, 0.6), des: 0.45, glide: true },
  { t: c[12], pos: detras(c[12] + 1, 0.8, -6, 5.5), look: detras(c[12] + 1, -0.5, 0, 0), des: 0.3 },
  { t: cintaT, pos: detras(cintaT + 0.6, 1.2, -5.5, 5.0), look: detras(cintaT + 0.6, -0.5, 0, 0), des: 0.3, glide: true },
  { t: c[13], pos: detras(c[13] + 0.1, -0.5, -2.5, 1.2), look: enAgua(c[13] + 0.1, 0.9), des: 0.6 },
  { t: olasT - 0.1, pos: detras(olasT + 0.5, 2.0, -5.0, 2.2), look: enAgua(olasT + 0.5, 0.5), des: 0.4 },
  { t: olasT + 1.2, pos: detras(arenaT, 1.6, -4.5, 2.0), look: enAgua(arenaT, 0.6), des: 0.4, glide: true },
  { t: arenaT + 0.2, pos: [CX1 + 1.0, -5.0, 2.0], look: [CX1 + 0.3, 0.0, 1.3], des: 0.4 },
  { t: c[14], pos: [AX + 0.8, AY - 4.2, 2.2], look: [AX + 1.5, AY + 1.5, 1.4], des: 0.4 },
  { t: sacaT + 0.3, pos: [RX - 0.8, -7.5, 2.3], look: [RX - 0.6, 1.0, 1.2], des: 0.35 },
  { t: c[15], pos: [RX - 0.3, -10.5, 3.6], look: [RX - 0.6, 3.0, 0.8], des: 0.3 },
  { t: orilla2T - 0.2, pos: [RX, -6, 9], look: [RX, 10, 0], des: 0.3, glide: true },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size, html) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px';
  if (html) { o.el.innerHTML = html; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '1000px'; o.el.style.lineHeight = '1.1'; } return o; };
grande('CORRIENTE DE RESACA', rioT, c[4] - 0.05, 76, 'CORRIENTE<br>DE RESACA');
grande('2,5 M/S', dosT, c[8] - 0.05, 96);
grande('NADAR DE COSTADO', costadoT, c[12] - 0.05, 76, 'NADAR<br>DE COSTADO');
tag({ text: 'Amigo', en: () => A.punto(0, 1.95), off: [200, -230], from: c[2] + 0.1, to: nadaT - 0.1 });
tag({ text: 'Sin olas', en: [RX, 9, 0.1], off: [0, -260], from: tranqT - 0.1, to: c[2] - 0.1 });
tag({ text: 'Orilla', en: [0, -0.5, 0.1], off: [0, -140], from: alejaT - 0.2, to: c[7] - 0.1 });
tag({ text: 'No hunde', en: () => P.punto(0, 0.6), off: [0, -260], from: hundeT, to: c[11] - 0.1 });
tag({ text: 'Unos metros', en: [RX, YC - 3, 0.1], off: [0, -330], from: angostoT, to: c[13] - 0.1 });

// ---------- sonidos ----------
sfx(0.05, 'splash', 0.45); sfx(1.0, 'splash', 0.3); sfx(c[2] + 0.2, 'pop', 0.2);
sfx(rioT - 0.03, 'riser_to', 0.5); sfx(rioT, 'boom', 0.55);
sfx(c[5] + 0.1, 'splash', 0.5); sfx(fuerzasT, 'splash', 0.5); sfx(alejaT - 0.03, 'riser_to', 0.6); sfx(alejaT, 'thud', 0.5);
sfx(ardenT, 'splash', 0.45); sfx(tragarT, 'splash', 0.6); sfx(pelearT, 'hiss', 0.35);
sfx(floT, 'splash', 0.3); sfx(costadoT, 'splash', 0.45); sfx(brazadasT, 'splash', 0.4);
sfx(olasT - 0.03, 'riser_to', 0.7); sfx(olasT, 'boom', 0.6); sfx(arenaT + 0.4, 'thud', 0.4);
sfx(sacaT, 'step', 0.4); sfx(c[15] + 0.1, 'hiss', 0.3); sfx(orilla2T, 'boom', 0.5);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
const olaY = (t, o) => 24 - ((t * 1.7 + o.f * 24) % 24);
k.run(t => {
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  palmas.forEach(p => { p.cop.rotation.z = 0.06 * Math.sin(t * 1.1 + p.f); p.cop.rotation.x = 0.04 * Math.sin(t * 1.7 + p.f); });
  bandera.scale.x = 1 + 0.08 * Math.sin(t * 9); bandera.rotation.z = 0.1 * Math.sin(t * 6);
  // olas
  for (const o of OLAS) { const y = olaY(t, o); o.g.position.y = y; o.g.visible = y > 0.3; o.g.scale.z = 0.5 + 0.8 * clamp01((10 - y) / 6) * clamp01(y / 1.5); }
  espumaRio.forEach(m => { const d = m.userData, y = (d.y0 + t * d.v) % 30; m.position.set(d.x + 0.15 * Math.sin(t + d.y0), 0.6 + y, WZ + 0.03); });
  // flechas (frase 5)
  const kf = popIn(t, c[4] + 0.1, c[5] + 0.2, 0.3);
  flechas.forEach(m => { const d = m.userData, kk = popIn(t, c[4] + 0.1 + d.f * 0.08, c[5] + 0.2, 0.3); m.visible = kk > 0.01;
    m.scale.setScalar(1.6 * Math.max(kk, 0.001)); m.position.y = d.y + d.dir * 1.2 * (((t - c[4]) * 0.8) % 1); });
  // boya: flota en el agua cerca del nadador; en la frase 8 el nadador pasa a su lado yendo para atrás
  const n = nadador(t);
  boya.position.set(RX - 1.6, 10.6, WZ + 0.05 * Math.sin(t * 2.4)); boya.rotation.y = 0.12 * Math.sin(t * 1.9);

  // ---- el nadador ----
  P.raiz.rotation.y = 0;
  const balanceo = 0.06 * Math.sin(t * 2.4);
  if (n.modo === 'crol' || n.modo === 'mira') {
    const fuerte = t > S0 && t < S1, vel = fuerte ? 1.4 : 0.9;
    const br = n.modo === 'crol' ? crol(t, vel) : mezclar(ABAJO, ARRIBA, 0.25 + 0.1 * Math.sin(t * 4));
    const cara = t < orillaT ? 'sorpresa' : t < c[3] ? 'normal' : t < c[5] ? 'sorpresa' : t >= c[6] && t < c[7] ? 'sorpresa' : t >= C0 ? 'serio' : 'enojado';
    P.posar(vivo({ x: n.x, y: n.y, alto: AW + balanceo, cara, brazos: br, ladeo: n.modo === 'crol' ? 9 * Math.sin((t * vel) * 2 * Math.PI) : 0 }, t, 0));
    if (n.modo === 'crol') { const u = crolArriba(t, vel); salp.forEach((s, i) => { const lado = i % 2 ? 1 : -1, ph = ((t * vel + (lado > 0 ? 0.5 : 0)) % 1);
      ver(s.m, ph < 0.35, n.x + lado * 0.5 + Math.cos(s.a) * 0.3 * ph * s.v, n.y - 0.1, WZ + 0.1 + 0.9 * ph * s.v - 2.2 * ph * ph, 0.22 * (1 - ph) + 0.06, 0.22 * (1 - ph) + 0.06, 0.9); }); }
    else salp.forEach(s => ver(s.m, false));
  } else if (n.modo === 'cansado') {
    const hunde = 0.18 * Math.max(0, Math.sin(t * 3.1)), tr = t > tragarT - 0.2;
    P.posar(vivo({ x: n.x, y: n.y, alto: AW - hunde + balanceo, cara: t > pelearT ? 'serio' : 'triste', brazos: t > c[9] ? mezclar(ABAJO, ENCOGE, 0.4) : crol(t, 0.55), ladeo: 12 * Math.sin(t * 3.3) }, t, 0));
    salp.forEach((s, i) => { const ph = ((t * 1.1 + i * 0.13) % 1); ver(s.m, t < c[9] && i < 8, n.x + Math.cos(s.a) * 0.6 * ph, n.y - 0.1, WZ + 0.1 + 0.6 * ph - 1.2 * ph * ph, 0.18 * (1 - ph) + 0.05); });
    gotasCara.forEach((g, i) => { const ph = ((t - tragarT) * 1.4 + i / 6) % 1; ver(g.m, tr && t < c[9] + 0.5, n.x + 0.25 * Math.cos(g.a), n.y - 0.25, WZ + 0.7 + 0.4 * ph, 0.08 * (1 - ph) + 0.03); });
  } else if (n.modo === 'flota') {
    const k0 = prog(t, F0, F0 + 0.6);
    P.posar(vivo({ x: n.x - 0.95 * k0, y: n.y, alto: lerp(AW, 0.06, k0) + 0.04 * Math.sin(t * 2.2), cara: t > floT + 0.4 ? 'neutro' : 'serio', brazos: mezclar(ABAJO, POSES.abierto, k0) }, t * 0.4, 0));
    P.raiz.rotation.y = rad(90) * k0 + 0.05 * Math.sin(t * 1.8);
    salp.forEach(s => ver(s.m, false)); gotasCara.forEach(g => ver(g.m, false));
  } else if (n.modo === 'ola') {
    const u = lin(t, O0, O1);
    P.posar(vivo({ x: n.x, y: n.y, alto: AW + 0.25 * Math.sin(u * Math.PI) + lerp(0, 0.5, prog(t, O1 - 0.5, O1)), cara: u > 0.4 ? 'feliz' : 'sorpresa', brazos: mezclar(ABAJO, ARRIBA, 0.6 + 0.3 * Math.sin(t * 5)) }, t, 0));
    salp.forEach((s, i) => { const ph = ((t * 1.3 + i / 16) % 1); ver(s.m, true, n.x + Math.cos(s.a) * 1.2, n.y + 0.4 - 0.4 * ph, WZ + 0.15 + 0.5 * ph, 0.3 * (1 - ph) + 0.08); });
  } else {
    const u = lin(t, O1, O1 + 2.2), alto = lerp(-0.9, 0, clamp01(u * 1.4));
    P.posar(vivo({ x: n.x, y: n.y, alto, cara: t > c[15] ? 'serio' : 'feliz', brazos: t > c[14] ? 'jarras' : u < 1 ? 'quieto' : mezclar(POSES.quieto, ARRIBA, prog(t, O1 + 2.2, O1 + 2.5)), piernas: u > 0 && u < 1 ? (Math.floor(t * 3) % 2 ? 'paso' : 'quieto') : 'quieto', inclina: 4 * Math.sin(t * 6) * (u < 1 ? 1 : 0) }, t, 0));
    salp.forEach(s => ver(s.m, false));
  }
  const ojoAgua = n.modo !== 'sale' || n.y > -0.2;
  contP.forEach(m => { if (ojoAgua) m.visible = false; });

  // ---- el amigo ----
  if (t < c[2]) A.posar(vivo({ x: AX, y: AY, cara: 'sonrisa', brazos: t > orillaT ? POSES.saludo : 'jarras' }, t, 2));
  else if (t < c[3] + 0.4) { const rie = t < nadaT - 0.1 || t > cercaT;
    A.posar(vivo({ x: AX, y: AY, cara: rie ? 'feliz' : 'canchero', brazos: rie ? mezclar(POSES.jarras, ARRIBA, 0.3 + 0.2 * Math.sin(t * 12)) : POSES.senala, alto: rie ? 0.06 * Math.abs(Math.sin(t * 13)) : 0, ladeo: rie ? 7 * Math.sin(t * 13) : 0 }, rie ? t * 0.3 : t, 2)); }
  else if (t < c[14]) { const preoc = t > c[8];
    A.posar(vivo({ x: AX, y: AY, cara: preoc ? (t > c[13] ? 'sorpresa' : 'triste') : 'canchero', brazos: preoc ? (t > c[13] ? ARRIBA : TAPA) : 'jarras', alto: t > c[13] ? hop(t, olasT, 0.2, 0.4) : 0 }, t, 2)); }
  else { const u = lin(t, c[14], sacaT + 0.4);
    A.posar(vivo({ x: lerp(AX, -3.0, u), y: lerp(AY, -0.4, u), cara: 'serio', brazos: t > sacaT - 0.2 ? mezclar(SENALA_IZQ, ARRIBA, 0.5 + 0.5 * Math.sin(t * 7)) : 'quieto', piernas: u > 0 && u < 1 ? (Math.floor(t * 4) % 2 ? 'paso' : 'quieto') : 'quieto' }, t, 2)); }

  // ---- la mujer y el chico, en la parte baja de la franja; al final salen ----
  const sale = lin(t, sacaT, sacaT + 2.0);
  const bY = lerp(1.5, -1.8, sale), kY = lerp(1.1, -2.0, sale);
  const altoB = lerp(-0.45, 0, clamp01(1 - bY / 1.5)), altoK = lerp(-0.3, 0, clamp01(1 - kY / 1.1));
  B.posar(vivo({ x: RX + 1.6 - 0.6 * sale, y: bY, alto: altoB, cara: t > sacaT ? 'sorpresa' : 'sonrisa', brazos: t > sacaT ? TAPA : mezclar(POSES.quieto, POSES.abierto, 0.5 + 0.5 * Math.sin(t * 2)), piernas: sale > 0 && sale < 1 ? (Math.floor(t * 4) % 2 ? 'paso' : 'quieto') : 'quieto' }, t, 4));
  K.posar(vivo({ x: RX - 1.3 + 0.3 * sale, y: kY, alto: altoK + (t < sacaT ? hop(t % 1.6, 0.2, 0.18, 0.4) : 0), cara: t > sacaT ? 'sorpresa' : 'feliz', brazos: t > sacaT ? 'quieto' : ARRIBA, piernas: sale > 0 && sale < 1 ? (Math.floor(t * 5) % 2 ? 'paso' : 'quieto') : 'quieto' }, t, 5));
  if (bY > 0) contB.forEach(m => { m.visible = false; });
  if (kY > 0) contK.forEach(m => { m.visible = false; });
});
