// "Bajaron al agua bajo un REACTOR en llamas… y los dieron por muertos" (historia, @lavozdelaburo, lote lvdl-1b, rehecho de 'chernobil').
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Época: mayo de 1986, planta soviética. Nada moderno (sin celulares, sin autos actuales, sin plástico).
// Decorados, lado a lado en x:
//   PLANTA (0): el descanso de arriba (z = 0) y, escalera abajo, el sótano inundado (piso a z = -1,8, agua a las rodillas),
//               caños, las dos válvulas al fondo y, en el techo, el resplandor del núcleo que se hunde.
//   COCINA (-60): la analogía de la llave de paso con la luz cortada.
//   AFUERA (60): los bomberos sacan el agua; el edificio del reactor con humo y la chimenea a rayas.
//   ARCHIVO (120): diarios y libros que los dan por muertos; el almanaque que pasa de 1986 a 2005.
//   SALA (180): 2019, los otros dos, vivos, con la estrella de héroe; la silla con flores del jefe de turno.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, clamp01 } from '/lib/kit.js';
import { efectos, relleno, hop, settle, vivo, camina, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';

const k = await montar('chernobil2');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, texto, personaje, en } = L;
const azar = rng(23), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const CX = -60, AX = 60, RX = 120, HX = 180;

// ---------- tiempos ----------
const aguaT = at('agua'), reactorT = at('reactor'), histT = at('daran'), muertosT = at('muertos');
const nucleoT = at('nucleo', c[1]), hundT = at('hunde', c[1]);
const nadieT = at('nadie', c[2]), vivoT = at('vivo', c[2]);
const fuegoT = at('fuego', c[3]), vaporT = at('vapor', c[3]), volarT = at('volar', c[3]);
const vaciarT = at('abrir', c[4]), valvT = at('valvulas', c[4]), sotanoT = at('sotano', c[4]);
const mandanT = at('mandan', c[5]), ingT = at('ingeniero', c[5]), memT = at('memoria', c[5]);
const jefeT = at('jefe', c[6]), medidorT = at('medidor', c[6]);
const trajesT = at('trajes', c[7]), linternasT = at('linternas', c[7]), escaleraT = at('escalera', c[7] + 0.5);
const rodT = at('rodillas', c[8]), oscT = at('oscuro', c[8]), canosT = at('canos', c[8]);
const llaveT = at('llave', c[9]), luzT = at('luz', c[9]);
const linterna2T = at('linterna', c[10]), recT = at('reconoce', c[10]), valv2T = at('reconoce', c[10]) + 0.5;
const siguenT = at('siguen', c[11]), giranT = at('abren', c[11]), correrT = at('corre', c[11]);
const subirT = at('subir', c[12]), empT = at('empapados', c[12]), pieT = at('pie', c[12]);
const bombT = at('bomberos', c[13]), tonT = at('toneladas', c[13]);
const diariosT = at('diarios', c[14]), murieronT = at('murieron', c[14]);
const infartoT = at('infarto', c[15]), diecT = at('diecinueve', c[15]);
const ucraniaT = at('ucrania', c[16]), heroesT = at('heroes', c[16]), vivosT = at('vivos', c[16]);
const leyendaT = at('leyenda', c[17]), salieronT = at('salieron', c[17]), caminandoT = at('caminando', c[17]);

// ---------- materiales ----------
const [hormigon, hormigonOsc, revoque, asfalto, tablas] = await Promise.all([
  L.pbr('beige_wall_001', 0.5, [0.78, 0.84, 0.80]), L.pbr('asphalt_02', 0.6, [0.80, 0.82, 0.82]), L.pbr('beige_wall_001', 0.5),
  L.pbr('asphalt_02', 0.5), L.pbr('brown_planks_05', 0.8)]);
const pintada = cl => { const m = revoque.clone(); m.color.setRGB(...cl); return m; };
const madera = liso([0.35, 0.20, 0.10], 0.6), marco = liso([0.12, 0.11, 0.11], 0.5), metal = liso([0.55, 0.57, 0.6], 0.35);
const techoM = liso([0.55, 0.56, 0.55], 0.9), papel = plano([0.96, 0.95, 0.90]);
const cano = toon([0.42, 0.48, 0.50], 0.6), canoAz = toon([0.25, 0.42, 0.62], 0.6), canoAm = toon([0.80, 0.62, 0.18], 0.6);
const rojoT = toon([0.78, 0.10, 0.08], 0.6), amarillo = toon([0.95, 0.78, 0.10], 0.7), negroT = toon([0.07, 0.07, 0.08], 0.7);
const dorado = toon([0.92, 0.72, 0.22], 0.7), blancoT = toon([0.95, 0.94, 0.90], 0.8), grisT = toon([0.55, 0.56, 0.57], 0.7);
await L.cargarPiezas();
const R = await relleno(L, ['oficina', 'taller', 'casa', 'calle'], 13);
const I = kitInterior(L, R), K = I.K;
const { bolaTex, figura, ver, manoMundo, llamaTex, llamaEn } = efectos(L);
const rotulo = (txt, alto, color, x, y, z, ancho, familia = 'cartel') => { const t = texto(txt, alto, color, { ancho, familia }); t.position.set(x, y, z); return t; };
/** Caño horizontal a lo largo de x (en la pared del fondo) o de y (paredes de los costados). */
const canoX = (x0, x1, y, z, r, m) => { const p = cil(r, x1 - x0, [(x0 + x1) / 2, y, z], m, 14); p.rotation.y = Math.PI / 2; return p; };
const canoY = (y0, y1, x, z, r, m) => { const p = cil(r, y1 - y0, [x, (y0 + y1) / 2, z], m, 14); p.rotation.x = Math.PI / 2; return p; };
/** Cartel de radiación (trébol negro sobre amarillo) mirando a -y. */
function trebol(x, y, z, r, padre) {
  const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g);
  caja([r * 2.4, 0.03, r * 2.4], [0, 0, 0], amarillo, [0, 0, 0], g);
  const negro = new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.DoubleSide });
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.RingGeometry(r * 0.28, r, 24, 1, i * 2 * Math.PI / 3 + Math.PI / 6, Math.PI / 3), negro); s.rotation.x = Math.PI / 2; s.position.y = -0.02; g.add(s); }
  const d = new THREE.Mesh(new THREE.CircleGeometry(r * 0.18, 20), negro); d.rotation.x = Math.PI / 2; d.position.y = -0.02; g.add(d);
  return g;
}
const lamparaJaula = (x, y, z, padre) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), liso([1, 0.9, 0.7], 0.4, [1, 0.85, 0.6], 2)); b.position.set(x, y, z); padre.add(b);
  caja([0.26, 0.14, 0.04], [x, y + 0.06, z + 0.13], marco); return b; };

// ============================== PLANTA ==============================
const gPl = en(new THREE.Group()); mundo.add(gPl);
const Z0 = -1.8, ZA = Z0 + 0.5, FY = 11, AN = 5.8, TZ = 4.2;            // piso del sótano, agua, pared del fondo, ancho, techo
caja([AN, 5.4, 0.3], [0, -0.3, -0.15], hormigonOsc);                    // descanso
caja([AN + 0.6, 0.3, TZ + 0.2], [0, -3.15, TZ / 2], hormigon);            // pared de atrás del descanso
caja([AN, 0.3, 1.8], [0, 2.25, -0.9], hormigonOsc);                     // frente del descanso
caja([AN, FY - 2.4, 0.2], [0, (FY + 2.4) / 2, Z0 - 0.1], hormigonOsc);  // piso del sótano
caja([AN, 0.3, TZ - Z0], [0, FY + 0.15, (TZ + Z0) / 2], hormigonOsc);   // pared del fondo
for (const s of [-1, 1]) caja([0.3, FY + 3, TZ - Z0], [s * (AN / 2 + 0.15), (FY - 3) / 2, (TZ + Z0) / 2], hormigon);
caja([AN + 0.6, FY + 3, 0.2], [0, (FY - 3) / 2, TZ + 0.1], techoM);
I.franja(0, AN, FY, -0.2 - Z0 + 1.2 + Z0, toon([0.30, 0.44, 0.40], 0.7));      // franja verde de abajo (descanso)
// escalera: 8 escalones de x -0,75 a 0,75, de y 2,4 (z 0) a 4,8 (z -1,8)
const ESC = 8, PE = 0.3, AE = -Z0 / ESC;
for (let i = 0; i < ESC; i++) caja([1.5, PE, AE * (ESC - i)], [0, 2.4 + i * PE + PE / 2, Z0 + AE * (ESC - i) / 2 - AE], hormigon);
const baranda = liso([0.75, 0.6, 0.1], 0.5);
for (const sx of [-0.85, 0.85]) {               // pasamanos de la escalera (bajan en diagonal)
  const p = cil(0.03, Math.hypot(2.4, 1.8), [sx, 3.6, 0.1], baranda, 8); p.rotation.x = Math.PI / 2 - Math.atan2(1.8, 2.4);
  for (const t of [0, 0.5, 1]) cil(0.025, 1.0, [sx, 2.4 + 2.4 * t, -1.8 * t + 0.5 - AE * 0.5], baranda, 8);
}
for (const [x0, x1] of [[-AN / 2, -0.85], [0.85, AN / 2]]) {               // baranda del borde del descanso
  canoX(x0, x1, 2.3, 1.05, 0.03, baranda); canoX(x0, x1, 2.3, 0.55, 0.025, baranda);
  for (let x = x0 + 0.1; x < x1; x += 0.7) cil(0.025, 1.05, [x, 2.3, 0.525], baranda, 8);
}
// caños: pared del fondo y paredes de los costados (bajan hasta el agua)
const canos = [];
for (const [z, r, m] of [[ZA + 0.35, 0.09, cano], [0.0, 0.07, canoAz], [0.7, 0.11, cano], [1.6, 0.08, canoAm], [2.6, 0.12, cano], [3.4, 0.07, canoAz]]) canos.push(canoX(-AN / 2, AN / 2, FY - 0.2, z, r, m));
for (const s of [-1, 1]) for (const [z, r, m] of [[ZA + 0.25, 0.08, cano], [ZA + 0.7, 0.1, canoAz], [0.3, 0.07, cano], [1.1, 0.09, canoAm], [2.2, 0.08, cano]]) canos.push(canoY(2.6, FY, s * (AN / 2 - 0.2), z, r, m));
for (const x of [-2.3, -1.6, 1.6, 2.3]) cil(0.08, TZ - Z0, [x, FY - 0.35, (TZ + Z0) / 2], x < 0 ? cano : canoAz, 12);
// el caño que lleva a las válvulas: baja por la derecha, cruza el fondo y entra en las válvulas (se ilumina al reconocerlo)
const canoBuenoM = toon([0.55, 0.60, 0.62], 0.6), canoBueno = [];
canoBueno.push(canoY(4.6, FY - 0.6, 1.95, ZA + 0.55, 0.1, canoBuenoM));
canoBueno.push(canoX(-0.7, 1.95, FY - 0.6, ZA + 0.55, 0.1, canoBuenoM));
// las dos válvulas: rueda roja sobre un caño vertical, delante de la pared del fondo
const ruedas = [-0.7, 0.7].map(x => {
  cil(0.09, 1.6, [x, FY - 0.6, ZA + 0.4], cano, 12); caja([0.3, 0.3, 0.3], [x, FY - 0.6, ZA + 0.55], grisT);
  const g = new THREE.Group(); g.position.set(x, FY - 0.82, ZA + 0.85); gPl.add(g);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 8, 24), rojoT); aro.rotation.x = Math.PI / 2; aro.castShadow = true; g.add(aro);
  for (let i = 0; i < 3; i++) caja([0.5, 0.03, 0.03], [0, 0, 0], rojoT, [0, i * Math.PI / 3, 0], g);
  cil(0.04, 0.12, [0, 0.03, 0], grisT, 10, g).rotation.x = 0;
  return g; });
const vRotulo = rotulo('VÁLVULAS', 0.13, '#f5f1e0', 0, FY - 0.03, ZA + 1.75, 1.2); caja([1.4, 0.03, 0.3], [0, FY - 0.01, ZA + 1.75], toon([0.2, 0.3, 0.45], 0.7));
// en el descanso: la puerta de chapa, el cartel de radiación, el tablero del plano y los carteles
caja([1.3, 0.1, 2.6], [-1.9, -2.95, 1.3], toon([0.36, 0.40, 0.38], 0.7)); caja([0.1, 0.06, 0.1], [-1.4, -2.98, 1.25], metal);
// en el frente del descanso que mira al agua (se ven desde abajo)
trebol(1.15, 2.42, -0.5, 0.17, gPl).rotation.z = Math.PI;
caja([0.7, 0.03, 0.26], [1.15, 2.41, -1.0], amarillo); rotulo('PELIGRO', 0.1, '#111111', 1.15, 2.43, -1.0, 0.6).rotation.z = Math.PI;
caja([1.6, 0.04, 0.45], [0, FY - 0.02, 3.0], toon([0.85, 0.85, 0.8], 0.8)); rotulo('REACTOR 4 · NIVEL -1', 0.14, '#1a1a1a', 0, FY - 0.05, 3.0, 1.45);
// tablero con el plano de los pasillos (sobre un atril, de cara a la cámara)
const tablero = new THREE.Group(); tablero.position.set(-1.75, 1.6, 0); gPl.add(tablero);
for (const s of [-1, 1]) caja([0.05, 0.05, 1.9], [s * 0.5, 0.08, 0.95], madera, [0, s * 0.06, 0], tablero);
caja([1.2, 0.04, 0.9], [0, 0, 1.55], toon([0.16, 0.30, 0.55], 0.8), [0, 0, 0], tablero);
const lin = plano([0.92, 0.95, 1]);
for (const [x, z, w, h] of [[0, 1.85, 1.0, 0.02], [0, 1.25, 1.0, 0.02], [-0.45, 1.55, 0.02, 0.62], [0.1, 1.55, 0.02, 0.62], [0.4, 1.4, 0.02, 0.32], [-0.2, 1.7, 0.6, 0.02], [0.25, 1.4, 0.3, 0.02]])
  caja([w, 0.01, h], [x, -0.03, z], lin, [0, 0, 0], tablero);
for (const x of [-0.25, 0.3]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 14), plano([1, 0.3, 0.25])); r.rotation.x = Math.PI / 2; r.position.set(x, -0.035, 1.4); tablero.add(r); }
texto('PLANO', 0.07, '#e8eefc', { padre: tablero, ancho: 0.5, familia: 'mano' }).position.set(0.3, -0.03, 1.92);
// cosas del descanso (lo justo): cajones, un balde, el tablero eléctrico y lámparas de jaula
R.poner('wooden_crate_01', [2.45, -1.2, 0], 0.3); R.poner('wooden_bucket_01', [-2.5, -0.6, 0], 0.2); R.poner('power_box_01', [-2.65, 0.6, 1.5], rad(90), { centro: true });
R.poner('wooden_crate_02', [-2.45, -1.9, 0], 1.2);
R.suelo([-2.8, -2.8, 2.8, 2.2], { hojas: 0, papeles: 0.04, piedras: 0.6 });
const bombillas = [lamparaJaula(-2.0, FY - 0.25, 2.2, gPl), lamparaJaula(2.0, FY - 0.25, 2.2, gPl), lamparaJaula(0, 1.0, TZ - 0.25, gPl)];
const lucesPl = [[V(0, 0.2, 3.4), 18], [V(0, 6.5, 2.6), 22], [V(0, FY - 1.6, 1.8), 16]].map(([p, i]) => { const l = new THREE.PointLight(0xffe0b8, i, 0, 2); l.position.copy(p); gPl.add(l); return [l, i]; });
// el agua (a las rodillas): plano verdoso semitransparente con ondas
const aguaM = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(0.10, 0.22, 0.22), roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.82 });
const agua = new THREE.Mesh(new THREE.PlaneGeometry(AN, FY - 2.4), aguaM); agua.position.set(0, (FY + 2.4) / 2, ZA); agua.receiveShadow = true; gPl.add(agua);
const ondaM = new THREE.MeshBasicMaterial({ color: 0xbfe6e0, transparent: true, opacity: 0.5, depthWrite: false });
const ondas = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 32), ondaM.clone()); m.visible = false; gPl.add(m); return m; });
// el núcleo que se hunde: grietas que brillan en el techo sobre el agua y un resplandor naranja
const brasaM = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(3.2, 1.1, 0.25) });
const grietas = new THREE.Group(); gPl.add(grietas);
for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(entre(0.4, 1.3), 0.06, 0.03), brasaM); m.position.set(entre(-2.2, 2.2), entre(5.5, 9.8), TZ - 0.01); m.rotation.z = entre(0, 3.14); grietas.add(m); }
const panza = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 0.75, 0.15) })); panza.scale.set(1, 0.8, 0.35); panza.position.set(0.3, 7.6, TZ); grietas.add(panza);
const resplandor = new THREE.PointLight(0xff7a2a, 0, 0, 2); resplandor.position.set(0.3, 7.6, TZ - 0.8); gPl.add(resplandor);
const vapor = Array.from({ length: 9 }, (_, i) => ({ m: figura(bolaTex, [0.9, 0.9, 0.92]), f: i / 9, x: entre(-1.8, 1.8), y: entre(5.5, 9.5) }));
const gotas = Array.from({ length: 8 }, () => figura(bolaTex, [0.75, 0.9, 0.95]));
// linternas: el cuerpo en la mano, la luz y un cono de luz que se ve en la oscuridad
const haces = [0, 1].map(() => {
  const cuerpo = new THREE.Group(); mundo.add(cuerpo);
  cil(0.04, 0.22, [0, 0, 0], toon([0.12, 0.12, 0.13], 0.7), 10, cuerpo).rotation.x = Math.PI / 2;
  cil(0.055, 0.05, [0, 0.12, 0], grisT, 12, cuerpo).rotation.x = Math.PI / 2;
  const sl = new THREE.SpotLight(0xfff2d0, 0, 9, rad(17), 0.45, 1.3); sl.castShadow = false; mundo.add(sl); mundo.add(sl.target);
  const cono = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.2, 20, 1, true).translate(0, -1.6, 0),
    new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.045, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  mundo.add(cono); return { cuerpo, sl, cono }; });

// ============================== COCINA (analogía) ==============================
const gCoc = en(new THREE.Group()); mundo.add(gCoc);
const FC = 5.5;
I.baldosas(CX, 7.2, -3, FC, 0.5, [0.80, 0.76, 0.66], [0.40, 0.36, 0.30]); I.cuarto(CX, 7.2, FC, 3.7, pintada([0.70, 0.80, 0.72]), techoM);
const mueble = toon([0.55, 0.40, 0.25], 0.65), PILA = V(CX + 0.4, FC - 0.5, 0);
caja([2.4, 0.8, 0.12], [PILA.x, PILA.y, 0.95], toon([0.75, 0.75, 0.72], 0.7)); caja([0.8, 0.6, 0.06], [PILA.x, PILA.y, 1.02], metal);
for (const dx of [-1.15, 1.15]) caja([0.1, 0.75, 0.9], [PILA.x + dx, PILA.y, 0.45], mueble);
caja([2.4, 0.05, 0.9], [PILA.x, PILA.y + 0.38, 0.45], toon([0.25, 0.2, 0.15], 0.7));
const puertitas = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(PILA.x + s * 1.1, PILA.y - 0.4, 0.05); gCoc.add(p); caja([0.55, 0.04, 0.8], [-s * 0.28, 0, 0.4], mueble, [0, 0, 0], p); p.rotation.z = s * 1.2; return p; });
for (const [x, z, m] of [[-0.6, 0.6, cano], [-0.3, 0.35, canoAz], [0, 0.55, cano], [0.3, 0.3, canoAm], [0.6, 0.5, cano]]) cil(0.035, 0.75, [PILA.x + x, PILA.y + 0.1, z], m, 8);
for (const z of [0.3, 0.62]) canoX(PILA.x - 0.8, PILA.x + 0.8, PILA.y + 0.1, z, 0.03, cano);
const llavePaso = caja([0.12, 0.03, 0.05], [PILA.x + 0.3, PILA.y - 0.0, 0.3], rojoT);
I.ventanaY(CX - 2.0, FC - 0.01, 2.1, 1.1, 1.2); I.estante(CX - 1.8, FC - 0.2, 2.9, 1.4, 'frascos'); R.poner('wall_clock', [CX + 1.9, FC - 0.05, 2.6], 0, { centro: true });
caja([0.9, 0.7, 0.9], [CX + 2.6, FC - 0.45, 0.45], blancoT);       // la heladera vieja (baja)
const lucesC = [[V(CX, 1.2, 3.0), 6], [V(CX, FC - 1.6, 2.8), 5]].map(([p, i]) => { const l = new THREE.PointLight(0x9fb4ff, i, 0, 2); l.position.copy(p); gCoc.add(l); return l; });
const vela = new THREE.PointLight(0xffa850, 5, 0, 2); gCoc.add(vela);
const llamaVela = figura(llamaTex, [1.2, 1.2, 1.2]);
const cuerpoVela = cil(0.03, 0.14, [0, 0, 0], blancoT, 10, gCoc);

// ============================== AFUERA (bomberos) ==============================
const gAf = en(new THREE.Group()); mundo.add(gAf);
caja([40, 40, 0.2], [AX, 10, -0.1], asfalto);
// el edificio del reactor: bloque de hormigón con la parte de arriba rota, humo, y la chimenea a rayas detrás
caja([26, 8, 11], [AX, 22, 5.5], hormigon); caja([26, 0.3, 0.6], [AX, 17.9, 3.5], hormigonOsc);
for (let i = 0; i < 9; i++) caja([entre(1.2, 3), entre(2, 6), entre(1, 4)], [AX + entre(-5, 5), 21 + entre(-2, 2), 11 + entre(-0.5, 1.2)], i % 2 ? hormigonOsc : hormigon, [entre(-0.3, 0.3), entre(-0.4, 0.4), entre(0, 1)]);
for (let x = -12; x <= 12; x += 3) caja([0.25, 0.3, 10], [AX + x, 17.85, 5], hormigonOsc);
const chim = new THREE.Group(); chim.position.set(AX - 8, 28, 0); gAf.add(chim);
for (let i = 0; i < 10; i++) cil(1.3 - i * 0.05, 3.2, [0, 0, 1.6 + i * 3.2], i % 2 ? blancoT : rojoT, 18, chim);
const humo = Array.from({ length: 12 }, (_, i) => ({ m: figura(bolaTex, [0.16, 0.15, 0.16]), f: i / 12 }));
const brillo = figura(bolaTex, [2.0, 0.7, 0.2]);
// pared con la boca del sótano por donde sale la manguera
caja([1.6, 0.2, 1.3], [AX + 1.2, 17.75, 0.65], negroT);
// camión de bomberos de la época: cabina, tanque, ruedas (de costado, mirando a -x)
function camion(x, y) {
  const g = new THREE.Group(); g.position.set(x, y, 0); gAf.add(g);
  caja([6.2, 2.3, 0.5], [0, 0, 0.85], negroT, [0, 0, 0], g);
  caja([1.9, 2.3, 1.9], [-2.3, 0, 1.9], rojoT, [0, 0, 0], g); caja([1.0, 2.32, 0.8], [-2.55, 0, 2.3], liso([0.1, 0.12, 0.15], 0.1, [0.4, 0.5, 0.6], 0.2), [0, 0, 0], g);
  caja([4.1, 2.3, 1.7], [0.95, 0, 1.95], rojoT, [0, 0, 0], g); caja([4.1, 2.32, 0.12], [0.95, 0, 2.2], blancoT, [0, 0, 0], g);
  for (const [dx, dz] of [[0.95, 2.95]]) caja([3.8, 0.4, 0.08], [dx, 0, dz], metal, [0, 0, 0], g);
  for (let i = 0; i < 6; i++) caja([0.06, 0.4, 0.06], [-0.8 + i * 0.7, 0, 3.0], metal, [0, 0, 0], g);
  for (const dx of [-2.2, 1.0, 2.3]) for (const s of [-1, 1]) { const r = cil(0.5, 0.35, [dx, s * 1.1, 0.5], negroT, 18, g); r.rotation.x = Math.PI / 2; cil(0.22, 0.37, [dx, s * 1.1, 0.5], grisT, 12, g).rotation.x = Math.PI / 2; }
  for (const dx of [-0.3, 0.6, 1.5, 2.4]) caja([0.7, 0.04, 0.8], [dx, -1.17, 1.9], toon([0.62, 0.08, 0.06], 0.6), [0, 0, 0], g);
  caja([0.25, 0.05, 0.25], [-2.3, -1.16, 2.6], liso([0.3, 0.5, 1], 0.2, [0.3, 0.5, 1], 1.2), [0, 0, 0], g);
  return g;
}
camion(AX + 3.6, 9.0);
const bomba = new THREE.Group(); bomba.position.set(AX - 0.9, 6.2, 0); gAf.add(bomba);
caja([1.1, 0.8, 0.7], [0, 0, 0.35], rojoT, [0, 0, 0], bomba); cil(0.18, 0.5, [0, 0, 0.9], metal, 12, bomba); caja([0.3, 0.3, 0.3], [0.6, 0, 0.5], grisT, [0, 0, 0], bomba);
const mangueraM = toon([0.85, 0.82, 0.70], 0.6);
L.cable([AX + 1.2, 17.6, 0.2], [AX - 0.3, 6.3, 0.35], 0.0, 0.07, mangueraM);
L.cable([AX - 1.45, 6.2, 0.35], [AX - 2.4, 3.2, 0.12], 0.0, 0.07, mangueraM);
const chorro = Array.from({ length: 10 }, (_, i) => ({ m: figura(bolaTex, [0.75, 0.85, 0.95]), f: i / 10 }));
caja([1.4, 1.2, 0.03], [AX - 2.6, 2.6, 0.005], toon([0.22, 0.24, 0.26], 0.7));   // rejilla del desagüe
for (let i = 0; i < 5; i++) caja([1.2, 0.04, 0.035], [AX - 2.6, 2.15 + i * 0.22, 0.02], negroT);
R.poner('Barrel_01', [AX - 3.2, 8.5, 0], 0.3); R.poner('wooden_crate_01', [AX - 3.8, 10.5, 0], 0.6);
R.suelo([AX - 6, -3, AX + 6, 17], { hojas: 0.2, papeles: 0.05, piedras: 1.2, colores: [[0.4, 0.35, 0.2], [0.35, 0.3, 0.2]] });
const charco = new THREE.Mesh(new THREE.CircleGeometry(1.6, 28), new THREE.MeshStandardMaterial({ color: 0x1a2426, roughness: 0.05, transparent: true, opacity: 0.7 })); charco.position.set(AX - 2.2, 3.0, 0.01); charco.scale.set(1.4, 1, 1); gAf.add(charco);

// ============================== ARCHIVO (diarios) ==============================
const gAr = en(new THREE.Group()); mundo.add(gAr);
const FR = 5.5;
caja([8, 9, 0.2], [RX, 1, -0.1], tablas); I.cuarto(RX, 7.4, FR, 3.8, pintada([0.92, 0.86, 0.72]), techoM);
I.franja(RX, 7.4, FR, 1.1, toon([0.40, 0.25, 0.14], 0.75));
I.contra('wooden_bookshelf_worn', RX - 2.4, FR); R.poner('potted_plant_01', [RX + 3.1, FR - 0.5, 0], 0);
I.ventanaY(RX - 0.9, FR - 0.01, 2.3, 1.3, 1.4);
const hm = I.mesa(RX - 0.3, 3.6, 2.0, 0.9, 0.76, madera);
for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) caja([0.55, 0.4, 0.012], [RX - 0.95 + i * 0.12, 3.6 + entre(-0.05, 0.05), hm + 0.008 + j * 0.013], papel, [0, 0, entre(-0.2, 0.2)]);
for (const [x, h, cl] of [[0.25, 0.1, [0.6, 0.15, 0.12]], [0.42, 0.08, [0.15, 0.3, 0.55]], [0.58, 0.12, [0.2, 0.45, 0.25]]]) caja([0.3, 0.42, h], [RX + x, 3.6, hm + h / 2], toon(cl, 0.7));
// almanaque de pared: la hoja con el año
caja([0.9, 0.04, 1.1], [RX + 2.0, FR - 0.03, 2.25], blancoT); caja([0.9, 0.05, 0.25], [RX + 2.0, FR - 0.04, 2.7], rojoT);
const anio = ['1986', '2005'].map(a => { const t = texto(a, 0.28, '#1a1a1a', { ancho: 0.66 }); t.position.set(RX + 2.0, FR - 0.07, 2.15); return t; });
rotulo('MAYO', 0.13, '#ffffff', RX + 2.0, FR - 0.07, 2.7, 0.7);
R.cuadro([RX + 0.4, FR - 0.03, 2.5], 0.5, 0.4); R.poner('potted_plant_02', [RX - 3.0, 4.6, 0], 0);
const lucesAr = (() => { const l = new THREE.PointLight(0xffe0b8, 15, 0, 2); l.position.set(RX, 1.2, 3.2); gAr.add(l); const l2 = new THREE.PointLight(0xffe0b8, 22, 0, 2); l2.position.set(RX, FR - 1.6, 3.2); gAr.add(l2); })();
// el diario que lee
const diario = new THREE.Group(); gAr.add(diario);
caja([0.9, 0.015, 0.62], [0, 0, 0], papel, [0, 0, 0], diario);
texto('MURIERON', 0.12, '#151515', { ancho: 0.8, padre: diario }).position.set(0, -0.012, 0.18);
texto('LOS TRES', 0.1, '#151515', { ancho: 0.8, padre: diario }).position.set(0, -0.012, 0.04);
for (const z of [-0.1, -0.15, -0.2, -0.25]) for (const x of [-0.22, 0.22]) caja([0.38, 0.01, 0.015], [x, -0.012, z], plano([0.4, 0.4, 0.42]), [0, 0, 0], diario);

// ============================== SALA (2019) ==============================
const gSa = en(new THREE.Group()); mundo.add(gSa);
const FS = 5.8;
caja([8.4, 9, 0.2], [HX, 1, -0.1], tablas); I.cuarto(HX, 8, FS, 4.0, pintada([0.92, 0.90, 0.84]), techoM);
for (const dx of [-2.6, 2.6]) caja([1.4, 0.15, 3.8], [HX + dx, FS - 0.12, 1.95], toon([0.15, 0.30, 0.62], 0.75));
for (const dx of [-1.3, 1.3]) {                       // banderas azul y amarilla en mástil
  cil(0.03, 2.8, [HX + dx, FS - 0.5, 1.4], dorado, 8);
  caja([0.9, 0.03, 0.3], [HX + dx + 0.47, FS - 0.5, 2.45], toon([0.15, 0.40, 0.80], 0.75)); caja([0.9, 0.03, 0.3], [HX + dx + 0.47, FS - 0.5, 2.15], toon([1.0, 0.82, 0.1], 0.75));
}
caja([3.2, 0.06, 0.5], [HX, FS - 0.05, 3.4], toon([0.2, 0.25, 0.45], 0.7)); rotulo('HÉROES DE UCRANIA · 2019', 0.18, '#f6eec8', HX, FS - 0.09, 3.4, 2.9);
caja([1.0, 0.7, 1.15], [HX, FS - 1.3, 0.575], toon([0.40, 0.24, 0.13], 0.72));       // atril
R.poner('potted_plant_01', [HX - 3.2, 4.8, 0], 0); R.poner('potted_plant_01', [HX + 3.2, 4.8, 0], 0);
// la silla del jefe de turno, con flores
const silla = I.silla(HX + 1.9, 3.0, 0, toon([0.40, 0.24, 0.13], 0.72));
for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), toon(i % 2 ? [0.95, 0.2, 0.2] : [1, 0.95, 0.9], 0.75)); f.position.set(HX + 1.9 + entre(-0.15, 0.15), 3.0 + entre(-0.05, 0.05), 0.68 + entre(0, 0.15)); gSa.add(f); }
caja([0.04, 0.3, 0.06], [HX + 1.9, 3.0, 0.62], toon([0.2, 0.45, 0.2], 0.7));
const lucesSa = (() => { const l = new THREE.PointLight(0xffe8c8, 16, 0, 2); l.position.set(HX, 1.2, 3.4); gSa.add(l); const l2 = new THREE.PointLight(0xffe8c8, 22, 0, 2); l2.position.set(HX, FS - 1.6, 3.4); gSa.add(l2); })();
// la estrella de héroe (en el pecho de cada uno)
const estrellaGeo = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.035 : 0.08, a = Math.PI / 2 + i * Math.PI / 5; i ? s.lineTo(r * Math.cos(a), r * Math.sin(a)) : s.moveTo(r * Math.cos(a), r * Math.sin(a)); } return new THREE.ShapeGeometry(s); })();
const estrellas = [0, 1].map(() => { const m = new THREE.Mesh(estrellaGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.2, 0.85, 0.2), side: THREE.DoubleSide })); mundo.add(m); m.visible = false; return m; });
en(null);

// ============================== personajes ==============================
const OBR = { manos: 'mano', calzado: 'bota' };
const E = personaje({ ...OBR, ropa: 'verde', sombrero: 'casco' });                                        // el ingeniero (Ananenko)
const D = personaje({ ...OBR, ropa: 'verde', sombrero: 'gorra_gris' });                                   // el del medidor (Bespálov)
const J = personaje({ ...OBR, ropa: 'verde', sombrero: 'pelo_gris', extras: ['bigote'] });                // el jefe de turno (Baránov)
const C = personaje({ ropa: 'bata', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato' });    // el compañero que no les cree
const K1 = personaje({ ropa: 'azul', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato' });   // la analogía
const F1 = personaje({ ropa: 'rojo', sombrero: 'casco_militar', manos: 'mano', calzado: 'bota' });        // bomberos
const F2 = personaje({ ropa: 'rojo', sombrero: 'casco_militar', manos: 'mano', calzado: 'bota' });
const LE = personaje({ ropa: 'camisa', sombrero: 'pelo_marron', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });  // el que lee
const E2 = personaje({ ropa: 'traje', sombrero: 'pelo_gris', manos: 'mano_clara', calzado: 'zapato' });                             // 2019
const D2 = personaje({ ropa: 'traje_marron', sombrero: 'pelo_gris', extras: ['bigote_blanco'], manos: 'mano_clara', calzado: 'zapato_marron' });
const TODOS = [E, D, J, C, K1, F1, F2, LE, E2, D2];

// poses (puntos en el cuerpo: x, z)
const brazoD = d => [POSES.quieto[0], d];
const LINT = brazoD([[0.27, 1.02], [0.52, 0.86], [0.70, 0.92]]);           // sostiene la linterna adelante
const LINT_ALTA = brazoD([[0.27, 1.02], [0.56, 1.0], [0.78, 1.14]]);
const RUEDA = (u) => brazoD([[0.27, 1.02], [0.56, 0.98 + 0.06 * Math.sin(u)], [0.80 + 0.06 * Math.cos(u), 1.02 + 0.08 * Math.sin(u)]]);
const RUEDA_I = (u) => [[[-0.27, 1.02], [-0.56, 0.98 + 0.06 * Math.sin(u)], [-0.80 - 0.06 * Math.cos(u), 1.02 + 0.08 * Math.sin(u)]], POSES.quieto[1]];
const MEDIDOR = brazoD([[0.27, 1.02], [0.50, 0.80], [0.36, 0.92]]);
const LEE = [[[-0.27, 1.02], [-0.48, 0.80], [-0.30, 1.0]], [[0.27, 1.02], [0.48, 0.80], [0.30, 1.0]]];
const GRITA = [[[-0.27, 1.02], [-0.62, 1.10], [-0.40, 1.5]], [[0.27, 1.02], [0.62, 1.10], [0.40, 1.5]]];   // manos en la boca
const VELA = brazoD([[0.27, 1.02], [0.50, 0.80], [0.62, 0.95]]);
// el medidor de radiación (cajita con dial) en la mano de D
const medidor = new THREE.Group(); mundo.add(medidor);
caja([0.2, 0.08, 0.14], [0, 0, 0], toon([0.85, 0.75, 0.25], 0.7), [0, 0, 0], medidor);
{ const d = cil(0.045, 0.01, [0, -0.045, 0.01], blancoT, 16, medidor); d.rotation.x = Math.PI / 2; }
const aguja = caja([0.006, 0.006, 0.04], [0, -0.052, 0.01], rojoT, [0, 0, 0], medidor);

// ---------- cámara ----------
const PX = 0;
k.shots([
  // gancho: desde el agua, los tres arriba, al borde de la escalera
  { t: 0, pos: [0.9, 7.8, -0.35], look: [0.1, 2.0, 0.9], des: 0.4 },
  { t: aguaT - 0.2, pos: [0.3, 6.6, -0.6], look: [0.1, 2.2, 0.6], des: 0.4, glide: true },
  { t: reactorT - 0.1, pos: [0.0, 3.4, -0.6], look: [0.3, 8.5, 2.4], des: 0.45 },
  { t: histT - 0.1, pos: [0.4, -2.6, 2.4], look: [0.0, 4.0, 0.3], des: 0.35 },
  // el núcleo arriba, el agua abajo
  { t: c[1], pos: [0.3, 3.0, 0.2], look: [0.3, 7.8, TZ - 0.2], des: 0.45 },
  { t: hundT - 0.1, pos: [0.0, 4.6, 0.3], look: [0.2, 8.0, ZA], des: 0.45, glide: true },
  // el compañero
  { t: c[2], pos: [1.2, -1.6, 2.1], look: [1.35, 0.9, 1.75], des: 0.45 },
  { t: nadieT - 0.15, pos: [1.55, -1.3, 2.0], look: [1.6, 0.6, 1.85], des: 0.7 },
  // si el fuego llega al agua
  { t: c[3], pos: [0.6, 4.2, 0.1], look: [0.2, 8.5, 1.4], des: 0.4 },
  { t: vaporT - 0.1, pos: [-0.3, 5.0, 0.0], look: [0.0, 8.5, 0.6], des: 0.4 },
  // hay que vaciar: viaje hasta las válvulas
  { t: c[4], pos: [0.0, 4.6, 0.3], look: [0.0, FY, -0.2], des: 0.4 },
  { t: valvT - 0.3, pos: [0.2, 6.3, 0.2], look: [0.0, FY, -0.1], des: 0.4, glide: true },
  // lo mandan a él: el plano
  { t: c[5], pos: [-0.9, -2.0, 2.15], look: [-1.1, 1.6, 1.45], des: 0.4 },
  { t: ingT - 0.1, pos: [-1.3, -1.0, 1.95], look: [-1.35, 1.6, 1.5], des: 0.5 },
  // con él van
  { t: c[6], pos: [0.05, -3.0, 2.2], look: [0.05, 1.6, 1.4], des: 0.35 },
  { t: medidorT - 0.2, pos: [0.85, -0.9, 1.9], look: [0.95, 1.4, 1.45], des: 0.6 },
  // trajes, linternas, escalera abajo (desde abajo)
  { t: c[7], pos: [0.45, -2.9, 2.3], look: [0.4, 2.0, 1.25], des: 0.35 },
  { t: escaleraT - 0.2, pos: [0.3, 7.4, -0.3], look: [0.0, 3.4, -0.4], des: 0.4 },
  // a las rodillas; a oscuras
  { t: c[8], pos: [-0.2, 9.2, -0.15], look: [0.0, 5.4, -0.35], des: 0.4 },
  { t: oscT - 0.15, pos: [-1.2, 9.0, 0.3], look: [0.3, 5.6, -0.2], des: 0.45 },
  { t: canosT - 0.1, pos: [1.2, 9.0, 0.3], look: [-0.3, 5.6, 0.0], des: 0.45, glide: true },
  // analogía
  { t: c[9], pos: [CX + 0.3, 0.6, 1.95], look: [CX + 0.25, FC, 1.0], cut: true, des: 0.4 },
  { t: luzT - 0.4, pos: [CX + 0.5, 3.1, 1.3], look: [CX + 0.4, FC, 0.6], des: 0.7 },
  // la linterna cae sobre un caño
  { t: c[10], pos: [0.2, 9.4, 0.0], look: [0.3, 5.6, -0.4], cut: true, des: 0.4 },
  { t: recT - 0.2, pos: [-0.35, 7.7, 0.05], look: [-0.45, 5.8, -0.15], des: 0.6 },
  { t: valv2T - 0.1, pos: [0.9, 6.6, -0.2], look: [1.6, FY - 0.6, -0.9], des: 0.5 },
  // siguen, abren, corre el agua
  { t: c[11], pos: [-0.9, 5.2, 0.2], look: [0.2, FY, -0.5], des: 0.4 },
  { t: giranT - 0.1, pos: [0.0, 5.0, 0.1], look: [0.0, FY, -0.45], des: 0.4 },
  { t: correrT - 0.1, pos: [0.5, 6.4, -0.1], look: [0.0, 10.0, -1.0], des: 0.45 },
  // el compañero los ve subir
  { t: c[12], pos: [0.45, -2.9, 2.4], look: [0.6, 2.8, 0.6], des: 0.35 },
  { t: empT - 0.15, pos: [1.0, -2.5, 2.1], look: [1.0, 1.2, 1.5], des: 0.4 },
  // afuera, los bomberos
  { t: c[13], pos: [AX - 1.2, -2.2, 2.2], look: [AX - 0.8, 6.0, 2.0], cut: true, des: 0.35 },
  { t: tonT - 0.6, pos: [AX - 0.5, -3.8, 2.6], look: [AX - 0.5, 10.0, 4.0], des: 0.3 },
  // diarios
  { t: c[14], pos: [RX - 0.2, 0.0, 2.1], look: [RX - 0.4, 3.0, 1.75], cut: true, des: 0.5 },
  { t: murieronT - 0.2, pos: [RX - 0.45, 1.0, 1.95], look: [RX - 0.5, 3.0, 1.75], des: 0.7 },
  // el jefe de turno: el almanaque
  { t: c[15], pos: [RX + 1.6, 1.6, 2.15], look: [RX + 1.9, FR, 2.1], des: 0.5 },
  { t: diecT - 0.2, pos: [RX + 1.95, 3.1, 2.2], look: [RX + 2.0, FR, 2.2], foco: 2.4, des: 0.8 },
  // 2019
  { t: c[16], pos: [HX + 0.4, -1.5, 2.15], look: [HX + 0.4, 3.5, 1.6], cut: true, des: 0.35 },
  { t: heroesT - 0.1, pos: [HX - 0.3, 0.3, 1.95], look: [HX - 0.3, 2.8, 1.8], des: 0.5 },
  { t: vivosT - 0.2, pos: [HX + 1.0, 0.0, 1.9], look: [HX + 1.5, 3.0, 1.0], des: 0.5 },
  // remate: salen caminando
  { t: c[17], pos: [0.65, -2.6, 2.2], look: [0.6, 2.2, 1.4], cut: true, des: 0.4 },
  { t: salieronT - 0.1, pos: [0.6, -2.95, 2.1], look: [0.6, 1.0, 1.5], des: 0.4, glide: true },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('Chernóbil · mayo 1986', Math.max(2.6, histT - 0.1), c[1] + 0.6, 66);
grande('20.000 toneladas', tonT - 0.6, c[14] - 0.1, 76);
tag({ text: 'Compañero', en: () => C.punto(0, 1.95), off: [-150, -230], from: c[2] + 0.1, to: nadieT - 0.2 });
tag({ text: 'Ingeniero', en: () => E.punto(0, 1.95), off: [150, -230], from: ingT, to: c[6] - 0.1 });
tag({ text: 'Jefe de turno', en: () => J.punto(0, 1.95), off: [-120, -230], from: jefeT, to: medidorT - 0.2 });
tag({ text: 'Medidor', en: () => D.punto(0, 1.95), off: [-130, -230], from: medidorT, to: c[7] - 0.1 });

// ---------- sonidos ----------
sfx(0.2, 'splash', 0.2); sfx(aguaT, 'splash', 0.3); sfx(nucleoT, 'riser', 0.3); sfx(hundT, 'hiss', 0.3);
sfx(nadieT, 'pop', 0.3); sfx(vaporT, 'hiss', 0.45); sfx(volarT, 'thud', 0.5); sfx(valvT, 'clang', 0.3);
sfx(ingT, 'tap', 0.35); sfx(medidorT, 'tap', 0.3); sfx(linternasT, 'tap', 0.4); sfx(linternasT + 0.15, 'tap', 0.35);
for (let i = 0; i < 4; i++) sfx(escaleraT + 0.2 + i * 0.35, 'step', 0.35); sfx(rodT, 'splash', 0.4); sfx(oscT - 0.2, 'clang', 0.35);
sfx(luzT, 'tap', 0.3); sfx(linterna2T - 0.5, 'riser_to', 0.35); sfx(recT, 'pop', 0.4);
for (let i = 0; i < 3; i++) sfx(siguenT + i * 0.3, 'splash', 0.25); sfx(giranT, 'clang', 0.45); sfx(correrT, 'splash', 0.5); sfx(correrT + 0.2, 'roll', 0.3);
for (let i = 0; i < 3; i++) sfx(subirT + i * 0.35, 'step', 0.3);
sfx(bombT, 'hiss', 0.4); sfx(diariosT, 'tap', 0.3); sfx(murieronT, 'thud', 0.35); sfx(diecT, 'tap', 0.4); sfx(heroesT, 'pop', 0.4);
for (let i = 0; i < 3; i++) sfx(salieronT + i * 0.35, 'step', 0.35);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
const up = V(0, 1, 0), tmp = V(0, 0, 0);
let haciaVal = 0;
/** Posa un personaje que puede estar en el descanso (z 0), en la escalera o en el agua (z -1,8), según y. */
const enPlanta = (P, pose, t, f) => { const y = pose.y, z = y <= 2.4 ? 0 : y >= 4.8 ? Z0 : -(y - 2.4) / 2.4 * -Z0; P.posar(vivo({ ...pose, alto: (pose.alto || 0) + z }, t, f)); };
/** Linterna i en la mano de P apuntando a 'blanco'. */
function linterna(i, P, br, blanco, on) {
  const h = haces[i]; if (!on || !P.raiz.visible) { h.cuerpo.visible = h.cono.visible = false; h.sl.intensity = 0; return; }
  const m = manoMundo(P, br); tmp.copy(blanco).sub(m).normalize();
  h.cuerpo.visible = true; h.cuerpo.position.copy(m); h.cuerpo.quaternion.setFromUnitVectors(up, tmp);
  h.sl.position.copy(m); h.sl.target.position.copy(blanco); h.sl.intensity = 40;
  h.cono.visible = true; h.cono.position.copy(m).addScaledVector(tmp, 0.12); h.cono.quaternion.setFromUnitVectors(V(0, -1, 0), tmp);
}
function planta(t, on) {
  gPl.visible = on;
  if (!on) { haces.forEach(h => { h.cuerpo.visible = h.cono.visible = false; h.sl.intensity = 0; }); medidor.visible = false; return; }
  // luz: el sótano se queda a oscuras desde "a oscuras" hasta que suben
  const osc = prog(t, oscT - 0.3, oscT + 0.2) * (1 - prog(t, c[12] - 0.2, c[12] + 0.1));
  lucesPl.forEach(([l, i], j) => { l.intensity = i * (j === 0 ? 1 - 0.55 * osc : 1 - 0.85 * osc); });
  bombillas.forEach((b, j) => { b.material.emissiveIntensity = j === 2 ? 2 : 2 * (1 - 0.95 * osc); });
  // el núcleo: brilla desde la frase 2 y late
  const brasa = 0.55 + 0.45 * prog(t, nucleoT - 0.3, nucleoT + 0.6), late = 1 + 0.15 * Math.sin(t * 5);
  brasaM.color.setRGB(3.2 * brasa * late, 1.1 * brasa * late, 0.25 * brasa); panza.position.z = TZ - 0.15 * prog(t, hundT - 0.2, hundT + 1.5);
  resplandor.intensity = 9 * brasa * late * (1 - 0.3 * osc);
  vapor.forEach((v, i) => { const u = (t * 0.35 + v.f) % 1, vis = t > vaporT - 0.2 && t < c[4] + 0.6; ver(v.m, vis, v.x, v.y, ZA + 0.1 + 1.6 * u, 0.35 + 0.6 * u, 0.35 + 0.6 * u, 0.45 * (1 - u) * prog(t, vaporT - 0.2, vaporT + 0.4)); });
  // cuánta agua hay: baja al abrir las válvulas
  const vacia = prog(t, correrT, correrT + 3.0); agua.position.z = ZA - 0.12 * vacia;
  // los personajes
  const final = t >= c[17], sube = t >= c[12] && !final, abajo = t >= escaleraT - 0.3 && t < c[12];
  const lint = t >= linternasT - 0.1 && t < c[12] + 1.0;
  const dark = osc > 0.05;
  let pE, pD, pJ;
  if (final) {        // remate: los tres caminan hacia la cámara por el descanso
    const u = prog(t, c[17], END);
    pE = { x: -0.55, y: lerp(1.9, 0.9, u), cara: 'sonrisa' }; pD = { x: 0.25, y: lerp(1.7, 0.7, u), cara: 'feliz' }; pJ = { x: 1.05, y: lerp(1.5, 0.5, u), cara: 'sonrisa' };
    const ca = (p, f) => ({ ...p, ...camina(t, c[17], END + 2, p.x, p.x + 0.001, p.y), y: p.y, piernas: camina(t, c[17] + f, END + 2, 0, 3.5, p.y).piernas, brazos: camina(t, c[17] + f, END + 2, 0, 3.5, p.y).brazos });
    pE = ca(pE, 0); pD = ca(pD, 0.2); pJ = ca(pJ, 0.4);
  } else if (sube) {  // suben la escalera empapados
    const u = (d) => prog(t, c[12] - 0.2 + d, empT + 0.4 + d);
    const yy = (d, y1) => lerp(5.0, y1, u(d));
    const paso = (d) => { const uu = u(d); return uu > 0 && uu < 1 ? { piernas: camina(t, 0, 1, 0, 0, 0).piernas } : {}; };
    void paso;
    pE = { x: -0.3, y: yy(0, 1.9), cara: t > pieT - 0.2 ? 'canchero' : 'serio' }; pD = { x: 0.35, y: yy(0.35, 1.6), cara: 'neutro' }; pJ = { x: 1.0, y: 1.8, cara: 'serio' };
    if (u(0) > 0 && u(0) < 1) Object.assign(pE, camina(t, c[12] - 0.2, empT + 0.4, -0.3, -0.29, pE.y), { y: pE.y });
    if (u(0.35) > 0 && u(0.35) < 1) Object.assign(pD, camina(t, c[12] + 0.15, empT + 0.75, 0.35, 0.36, pD.y), { y: pD.y });
  } else if (abajo) {
    // bajan (E y D al agua; el jefe se queda en la escalera alumbrando), caminan hasta las válvulas
    const bajaE = prog(t, escaleraT - 0.3, rodT), bajaD = prog(t, escaleraT, rodT + 0.3);
    const vaE = prog(t, siguenT, giranT - 0.1), vaD = prog(t, siguenT + 0.2, giranT);
    const yE = t < siguenT ? lerp(2.1, 5.8, bajaE) : lerp(5.8, FY - 0.9, vaE), yD = t < siguenT ? lerp(1.9, 5.4, bajaD) : lerp(5.4, FY - 0.9, vaD);
    const xE = t < siguenT ? lerp(-0.3, -0.5, bajaE) : lerp(-0.5, -1.2, vaE), xD = t < siguenT ? lerp(0.35, 0.6, bajaD) : lerp(0.6, 1.2, vaD);
    const andE = (bajaE > 0 && bajaE < 1) || (vaE > 0 && vaE < 1), andD = (bajaD > 0 && bajaD < 1) || (vaD > 0 && vaD < 1);
    const gira = t > giranT;
    const reconoce = t > recT - 0.3 && t < siguenT;
    pE = { x: xE, y: yE, cara: gira ? (t > correrT ? 'feliz' : 'serio') : reconoce ? 'sorpresa' : dark ? 'serio' : 'neutro' };
    pD = { x: xD, y: yD, cara: gira ? (t > correrT ? 'sonrisa' : 'serio') : 'serio' };
    if (andE) Object.assign(pE, camina(t, 0, 99, 0, yE * 1.4, yE), { x: xE, y: yE });
    if (andD) Object.assign(pD, camina(t, 0, 99, 0, yD * 1.4, yD), { x: xD, y: yD });
    pE.brazos = gira ? RUEDA(t * 7) : lint ? (reconoce ? LINT_ALTA : LINT) : pE.brazos;
    pD.brazos = gira ? RUEDA_I(t * 7 + 1) : lint ? LINT : pD.brazos;
    pJ = { x: 0.05, y: 2.3, cara: 'serio', brazos: lint ? LINT : 'quieto' };
  } else {           // en el descanso, antes de bajar
    pE = { x: -0.3, y: 2.0, cara: t < c[2] ? 'serio' : 'neutro' }; pD = { x: 0.45, y: 1.8, cara: 'serio' }; pJ = { x: 1.05, y: 1.6, cara: 'neutro' };
    if (t >= c[5] && t < c[7]) { pE = { x: -0.85, y: 1.7, cara: t > memT - 0.3 ? 'canchero' : 'serio', brazos: mezclar(POSES.quieto, SENALA_IZQ, prog(t, c[5] + 0.1, ingT)) };
      pJ = { x: 0.1, y: 1.6, cara: 'serio', brazos: t > jefeT - 0.1 && t < medidorT ? 'saludo' : 'quieto' }; pD = { x: 0.95, y: 1.4, cara: 'neutro', brazos: t > medidorT - 0.2 ? MEDIDOR : 'quieto' }; }
    if (t >= c[7]) { pE = { x: -0.3, y: 2.0, cara: 'serio', brazos: t > linternasT ? LINT : 'quieto' }; pD = { x: 0.45, y: 1.8, cara: 'serio', brazos: t > linternasT ? LINT : 'quieto' }; pJ = { x: 1.25, y: 1.4, cara: 'serio', brazos: t > linternasT ? LINT : 'quieto' }; }
    if (t < c[1]) { pE.brazos = mezclar(POSES.quieto, ENCOGE, 0.2 + 0.1 * Math.sin(t * 3)); }
  }
  enPlanta(E, pE, t, 0); enPlanta(D, pD, t, 1.7); enPlanta(J, pJ, t, 3.1);
  // linternas: blanco según el momento (barren los caños, se detienen en el caño bueno, apuntan a las válvulas)
  const barre = Math.sin(t * 1.6);
  const blancoE = t < linterna2T - 0.2 ? V(0.5 + 1.6 * barre, FY - 0.3, ZA + 0.9 + 0.6 * Math.cos(t * 1.1)) : t < siguenT ? V(1.95, 8.2, ZA + 0.55) : V(-0.7, FY - 0.8, ZA + 0.85);
  const blancoD = t < siguenT ? V(-0.8 - 1.2 * Math.sin(t * 1.3 + 1), FY - 0.3, ZA + 1.0) : V(0.7, FY - 0.8, ZA + 0.85);
  linterna(0, E, pE.brazos === LINT_ALTA ? LINT_ALTA : LINT, blancoE, lint && !final && (abajo || t < escaleraT) && t < giranT);
  linterna(1, D, LINT, blancoD, lint && !final && (abajo || t < escaleraT) && t < giranT);
  void haciaVal;
  // el caño bueno se ilumina al reconocerlo
  const bueno = prog(t, linterna2T, recT) * (1 - prog(t, c[12], c[12] + 0.3));
  canoBuenoM.uniforms.uColor.value.setRGB(0.55 + 0.6 * bueno, 0.60 + 0.5 * bueno, 0.62 + 0.1 * bueno);
  // las ruedas giran
  const giro = Math.max(0, t - giranT) * 3.0; ruedas[0].rotation.y = giro; ruedas[1].rotation.y = -giro;
  // ondas alrededor de las piernas en el agua
  let n = 0;
  for (const [P, p] of [[E, pE], [D, pD]]) { if (p.y < 4.8 || n >= ondas.length) continue;
    for (let j = 0; j < 3; j++) { const m = ondas[n++], u = ((t * 0.8 + j / 3) % 1); m.visible = true; m.position.set(p.x, p.y, agua.position.z + 0.01); m.scale.setScalar(0.2 + 0.55 * u); m.material.opacity = 0.55 * (1 - u); } }
  if (t > correrT) for (let j = 0; j < 3 && n < ondas.length; j++) { const m = ondas[n++], u = ((t * 0.6 + j / 3) % 1); m.visible = true; m.position.set(0, FY - 1.0, agua.position.z + 0.01); m.scale.setScalar(0.3 + 1.4 * u); m.material.opacity = 0.6 * (1 - u); }
  for (; n < ondas.length; n++) ondas[n].visible = false;
  // gotas al subir
  gotas.forEach((g, i) => { const P = i % 2 ? D : E, on2 = sube && P.raiz.visible; if (!on2) { g.visible = false; return; }
    const u = ((t * 1.3 + i * 0.27) % 1), b = P.punto((i % 4 - 1.5) * 0.12, 1.0); const q = mundo.worldToLocal(b.clone()); ver(g, true, q.x, q.y - 0.05, q.z - 0.9 * u, 0.06, 0.08, 0.8 * (1 - u)); });
  // el medidor en la mano de D
  medidor.visible = D.raiz.visible && t > medidorT - 0.2 && t < c[12] && !final;
  if (medidor.visible) { const br = abajo ? LINT : MEDIDOR; const h = manoMundo(D, abajo ? POSES.quieto : br);
    if (abajo) { const q = mundo.worldToLocal(D.punto(-0.36, 0.92)); medidor.position.set(q.x, q.y - 0.06, q.z); } else medidor.position.set(h.x, h.y - 0.06, h.z + 0.05);
    aguja.rotation.y = 0.6 * Math.sin(t * 9) + (abajo ? 0.6 : 0); }
  // el compañero en el descanso
  const grita = t > c[2] && t < c[3], cambia = t > subirT - 0.2;
  if (t >= c[5] && t < c[12] - 0.3) { C.posar(oculto); return; }
  C.posar(vivo({ x: 1.65, y: 0.8, cara: cambia ? (t > empT ? 'sorpresa' : 'neutro') : grita ? 'enojado' : t < c[2] ? 'serio' : 'serio',
    brazos: grita ? GRITA : cambia && t > empT && !final ? ARRIBA : final ? 'saludo' : 'quieto', alto: cambia && !final ? hop(t, empT, 0.12) : 0 }, t, 4));
}
function cocina(t, on) {
  gCoc.visible = on; if (!on) { llamaVela.visible = false; return; }
  const abre = prog(t, c[9], c[9] + 0.5); puertitas.forEach((p, i) => { p.rotation.z = (i ? 1 : -1) * 1.2 * abre; });
  const br = VELA; K1.posar(vivo({ x: CX - 0.25, y: 3.9, cara: t > luzT ? 'triste' : 'serio', brazos: br, inclina: 6 }, t, 2));
  const h = manoMundo(K1, br); cuerpoVela.position.set(h.x, h.y - 0.05, h.z + 0.07);
  llamaEn(llamaVela, t, h.x, h.y - 0.05, h.z + 0.14, 0.1 + 0.02 * Math.sin(t * 9)); vela.position.set(h.x, h.y - 0.3, h.z + 0.3); vela.intensity = 5 + 0.8 * Math.sin(t * 13);
}
function afuera(t, on) {
  gAf.visible = on; if (on) L.luz.position.copy(L.luz.target.position).addScaledVector(V(-0.3, -0.55, 0.78).normalize(), 70);
  if (!on) { [...humo.map(h => h.m), ...chorro.map(h => h.m), brillo].forEach(m => { m.visible = false; }); return; }
  humo.forEach((h, i) => { const u = (t * 0.12 + h.f) % 1; ver(h.m, true, AX + 2 * Math.sin(i * 2.1) + 3 * u, 21 + Math.cos(i) * 2, 11 + 9 * u, 3 + 5 * u, 3 + 5 * u, 0.85 * (1 - u * u)); });
  ver(brillo, true, AX, 20, 11.5, 7 + 0.6 * Math.sin(t * 4), 3.5, 0.55);
  chorro.forEach((h, i) => { const u = (t * 1.6 + h.f) % 1; ver(h.m, true, AX - 2.4 - 0.15 * u + 0.05 * Math.sin(i), 3.2 - 0.6 * u, 0.15 + 0.1 * Math.sin(u * 3), 0.22 + 0.25 * u, 0.2 + 0.2 * u, 0.8 * (1 - u)); });
  F1.posar(vivo({ x: AX - 2.0, y: 4.8, cara: 'serio', brazos: ACERCA }, t, 1));
  F2.posar(vivo({ x: AX + 0.5, y: 5.6, cara: t > tonT ? 'canchero' : 'neutro', brazos: t > tonT - 0.2 ? 'senala' : 'jarras' }, t, 3));
}
function archivo(t, on) {
  gAr.visible = on; if (!on) { diario.visible = false; return; }
  const pasa = t > infartoT + 0.1; anio[0].visible = !pasa; anio[1].visible = pasa;
  if (pasa) anio[1].position.z = FR > 0 ? 2.15 + 0.08 * Math.exp(-6 * (t - infartoT - 0.1)) : 2.15;
  const br = LEE; LE.posar(vivo({ x: RX - 0.5, y: 2.9, cara: t > murieronT ? 'triste' : 'serio', brazos: br, aplastar: settle(t, murieronT, 0.08) }, t, 1));
  const a = mundo.worldToLocal(LE.punto(0, 1.0)); diario.visible = true; diario.position.set(a.x, a.y - 0.18, a.z + 0.02); diario.rotation.z = LE.raiz.rotation.z;
}
function sala(t, on) {
  gSa.visible = on; if (!on) { estrellas.forEach(e => { e.visible = false; }); return; }
  const k0 = prog(t, heroesT - 0.3, heroesT + 0.3);
  E2.posar(vivo({ x: HX - 0.75, y: 2.8, cara: t > heroesT ? 'sonrisa' : 'serio', brazos: t > vivosT ? 'saludo' : 'quieto' }, t, 0));
  D2.posar(vivo({ x: HX + 0.35, y: 2.9, cara: t > heroesT ? 'feliz' : 'neutro', brazos: 'quieto' }, t, 2));
  [E2, D2].forEach((P, i) => { const e = estrellas[i]; const q = mundo.worldToLocal(P.punto(-0.12, 1.25)); e.visible = k0 > 0.05; e.position.set(q.x, q.y - 0.05, q.z);
    e.rotation.set(Math.PI / 2, P.raiz.rotation.z, 0, 'ZXY'); e.scale.setScalar(k0 * (1 + 0.15 * Math.sin(t * 4 + i))); });
}
k.run(t => {
  const x = camera.position.x, set = Math.round(x / 60) * 60;
  TODOS.forEach(p => p.posar(oculto));
  planta(t, set === 0); cocina(t, set === CX); afuera(t, set === AX); archivo(t, set === RX); sala(t, set === HX);
});
