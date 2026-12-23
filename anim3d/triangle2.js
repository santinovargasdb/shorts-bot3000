// "Les cerraban la PUERTA con llave… y esa llave cambió las leyes" (historia, @lavozdelaburo, lote lvdl-1b, rehecho de 'triangle').
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba. Época 1911.
// Decorados, lado a lado en x:
//   TALLER (0): el noveno piso. Mesa larga con máquinas de coser, la puerta de la escalera con candado (izq.), el ascensor
//               con reja y cuadrante (der.), reloj, el cajón de retazos que se prende. Al final la puerta se abre.
//   CALLE (60): la fachada de diez pisos con fuego arriba, la escalera de incendios que se dobla, el carro de bomberos con la
//               escalera que no llega. Nunca se muestran víctimas.
//   MARCHA (120): la calle bajo la lluvia, la gente con paraguas y la bandera "NUNCA MÁS".
//   INSPECCIÓN (180): otra fábrica: el inspector y la joven ante la puerta encadenada; después rociadores, simulacro y puerta libre.
//   JUICIO (240): el estrado, el jurado y los dueños.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, relleno, popIn, hop, settle, vivo, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';

const k = await montar('triangle2');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, texto, personaje, en } = L;
const azar = rng(31), entre = (a, b) => a + (b - a) * azar(), de = l => l[Math.floor(azar() * l.length)];
const XT = 0, XC = 60, XM = 120, XI = 180, XJ = 240;

// ---------- tiempos ----------
const leyes1 = at('leyes');
const telaT = at('tela', c[1]);
const rieT = at('rie', c[2]), abroT = at('abro', c[2]);
const cajonT = at('cajon', c[3]), fuegoT = at('fuego', c[3]);
const cerradaT = at('cerrada', c[4]);
const otraT = at('sacando', c[5]);
const rielesT = at('rieles', c[6]), subirT = at('subir', c[6]);
const doblaT = at('dobla', c[7]), caeT = at('cae', doblaT + 0.1);
const lleganT = at('quedan', c[8]), pisosT = at('pisos', c[8]);
const cientoT = at('ciento', c[9]);
const lluviaT = at('lluvia', c[10]);
const fabricaT = at('fabrica', c[11]);
const incendioT = at('incendio', c[12]);
const absuelveT = at('absuelve', c[13]), duenosT = at('duenos', c[13]);
const rociT = at('rociadores', c[14]), simuT = at('simulacros', c[14]), puertasT = at('puertas', c[14]);
const primeraT = at('primera', c[15]);
const abriendoT = at('abriendo', c[16]), todasT = at('todas', c[16]);
const FUEGO0 = cajonT + 0.25;                                  // el cajón se prende

// ---------- materiales ----------
const [tablas, revoque, ladrillo, adoquin, vereda, revoqueC, maderaOsc] = await Promise.all([
  L.pbr('brown_planks_05', 0.5), L.pbr('beige_wall_001', 0.35, [1.55, 1.42, 1.15]), L.pbr('brick_wall_001', 0.35, [1.5, 1.3, 1.15]),
  L.pbr('cobblestone_01', 0.8), L.pbr('asphalt_02', 0.3, [1.05, 1.0, 0.95]), L.pbr('beige_wall_001', 0.3, [1.7, 1.6, 1.4]),
  L.pbr('brown_planks_05', 0.6, [0.75, 0.6, 0.5])]);
const madera = toon([0.45, 0.27, 0.13], 0.7), maderaC = toon([0.66, 0.46, 0.26], 0.75), negro = toon([0.06, 0.06, 0.07], 0.7);
const hierro = liso([0.07, 0.07, 0.08], 0.45), bronce = toon([0.95, 0.72, 0.22], 0.75), crema = toon([0.96, 0.92, 0.80], 0.85);
const rojo = toon([0.80, 0.12, 0.10], 0.7), oscuro = toon([0.10, 0.09, 0.09], 0.8), techoM = plano([0.86, 0.84, 0.78], false);
const TELAS = [[0.97, 0.96, 0.92], [0.92, 0.86, 0.72], [0.72, 0.80, 0.92], [0.95, 0.78, 0.80], [0.97, 0.96, 0.92]].map(x => toon(x, 0.85));
const vidrioF = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25), fuegoV = liso([1, 0.45, 0.1], 0.4, [1.0, 0.42, 0.08], 2.2);
await L.cargarPiezas();
const R = await relleno(L, ['taller', 'oficina', 'casa'], 13);
const I = kitInterior(L, R);
const { bolaTex, llamaTex, chispaTex, figura, ver, llamaEn, manoMundo } = efectos(L);

/** Pared del fondo (cara en y = F) con huecos [[x0, x1, alto_del_hueco]] ordenados de izquierda a derecha. */
function paredFondo(X, an, F, alto, mat, huecos) {
  let x = X - an / 2;
  for (const [x0, x1, z1] of huecos) {
    caja([x0 - x, 0.3, alto], [(x + x0) / 2, F + 0.15, alto / 2], mat); caja([x1 - x0, 0.3, alto - z1], [(x0 + x1) / 2, F + 0.15, (alto + z1) / 2], mat);
    x = x1;
  }
  caja([X + an / 2 - x, 0.3, alto], [(x + X + an / 2) / 2, F + 0.15, alto / 2], mat);
}
function costadosTecho(X, an, F, alto, mat, y0 = -3) {
  for (const s of [-1, 1]) caja([0.3, F - y0, alto], [X + s * (an / 2 + 0.15), (F + y0) / 2, alto / 2], mat);
  caja([an + 0.6, F - y0, 0.2], [X, (F + y0) / 2, alto + 0.1], techoM);
  caja([an, 0.05, 0.14], [X, F - 0.02, 0.07], madera);
  for (let y = y0 + 0.6; y < F; y += 1.4) caja([an, 0.22, 0.28], [X, y, alto - 0.14], madera);                    // vigas del techo
}
/** Cartel de chapa o madera en la pared del fondo, con el texto ajustado al ancho. */
function cartel(x, y, z, w, h, txt, fondo, color, alto = 0.2, familia) {
  caja([w, 0.04, h], [x, y, z], fondo); const t = texto(txt, alto, color, { ancho: w - 0.12, familia }); t.position.set(x, y - 0.03, z); return t;
}
/** Reloj de pared de 1911 (caja de madera, esfera crema, agujas negras) que mira a -y. Devuelve las agujas. */
function reloj(x, y, z, r = 0.32) {
  const caraR = new THREE.Mesh(new THREE.CircleGeometry(r, 32), plano([0.97, 0.94, 0.84])); caraR.rotation.x = Math.PI / 2; caraR.position.set(x, y - 0.06, z); L.mundo.add(caraR);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 32), madera); aro.rotation.x = Math.PI / 2; aro.position.set(x, y - 0.06, z); L.mundo.add(aro);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; caja([0.03, 0.01, 0.07], [x + Math.sin(a) * r * 0.82, y - 0.075, z + Math.cos(a) * r * 0.82], negro, [0, -a, 0]); }
  const aguja = (largo, ancho) => { const g = new THREE.Group(); g.position.set(x, y - 0.09, z); L.mundo.add(g); caja([ancho, 0.01, largo], [0, 0, largo / 2], negro, [0, 0, 0], g); return g; };
  return [aguja(r * 0.55, 0.045), aguja(r * 0.8, 0.03)];
}
const ponerHora = ([h, m], hh, mm) => { h.rotation.y = (hh % 12 + mm / 60) * Math.PI / 6; m.rotation.y = mm * Math.PI / 30; };
/** Máquina de coser de pedal (cuerpo negro con filete dorado y volante) sobre una mesa a z. */
function maquina(x, y, z) {
  caja([0.42, 0.2, 0.12], [x, y, z + 0.06], negro); caja([0.1, 0.18, 0.32], [x + 0.17, y, z + 0.26], negro); caja([0.46, 0.18, 0.1], [x - 0.02, y, z + 0.45], negro);
  caja([0.07, 0.07, 0.18], [x - 0.21, y, z + 0.33], negro); caja([0.3, 0.19, 0.02], [x - 0.02, y - 0.005, z + 0.45], bronce);
  const v = cil(0.1, 0.03, [x + 0.25, y, z + 0.3], bronce, 16); v.rotation.y = Math.PI / 2;
}
/** Pila de telas dobladas (blusas) y rollos. */
function pila(x, y, z, n = 5) { let zz = z; for (let i = 0; i < n; i++) { const h = entre(0.05, 0.09); caja([entre(0.42, 0.55), entre(0.32, 0.4), h], [x + entre(-0.03, 0.03), y, zz + h / 2], de(TELAS)); zz += h; } return zz; }
function rollo(x, y, z, largo = 1.2) { const r = cil(entre(0.11, 0.16), largo, [x, y, z], de(TELAS), 16); r.rotation.y = Math.PI / 2; return r; }
/** Faro de gas de vereda (poste de hierro y farol de vidrio). */
function farol(x, y, z = 0.15) { cil(0.06, 3.6, [x, y, z + 1.8], hierro, 10); caja([0.34, 0.34, 0.5], [x, y, z + 3.85], liso([0.9, 0.8, 0.5], 0.3, [1.0, 0.85, 0.5], 0.8)); caja([0.42, 0.42, 0.06], [x, y, z + 4.12], hierro); cil(0.12, 0.12, [x, y, z + 4.2], hierro, 10); }

// ============================== TALLER (0) ==============================
const gT = en(new THREE.Group()); mundo.add(gT);
const F = 5.5, AN = 8, ALTO = 4.0;
const PX0 = XT - 2.75, PX1 = XT - 1.45, PZ = 2.75;            // la puerta de la escalera
const EX0 = XT + 1.65, EX1 = XT + 3.15, EZ = 2.85, EXC = (EX0 + EX1) / 2;   // el ascensor
caja([AN + 0.6, 9, 0.2], [XT, 1.25, -0.1], tablas);
paredFondo(XT, AN, F, ALTO, revoque, [[PX0, PX1, PZ], [EX0, EX1, EZ]]);
costadosTecho(XT, AN, F, ALTO, revoque);
caja([AN, 0.03, 1.1], [XT, F - 0.015, 0.55], toon([0.45, 0.30, 0.18], 0.8));                 // revestimiento de madera abajo
caja([AN, 0.06, 0.06], [XT, F - 0.05, 1.12], madera);
I.ventanaY(XT, F - 0.01, 2.25, 1.5, 1.45);
cartel(XT + 0.45, F - 0.04, 3.5, 2.2, 0.42, 'TRIANGLE WAIST CO.', toon([0.12, 0.20, 0.15], 0.8), '#f1e3b5', 0.2);
const agujasT = reloj(XT - 1.0, F, 3.5, 0.22);
for (const x of [-3.1, 3.6]) { const p = cil(0.06, AN, [XT, F - 0.12, 3.75], hierro, 10); p.rotation.y = Math.PI / 2; break; }
// perchero con sacos y sombreros junto a la puerta
caja([1.0, 0.06, 0.06], [XT - 3.4, F - 0.08, 2.3], madera);
for (const [dx, col] of [[-0.3, [0.25, 0.22, 0.3]], [0.05, [0.45, 0.3, 0.2]], [0.35, [0.2, 0.3, 0.45]]]) caja([0.3, 0.1, 0.9], [XT - 3.4 + dx, F - 0.13, 1.8], toon(col, 0.8));
// baldes de agua contra la pared, bajo la ventana
for (const x of [-0.55, 0.0, 0.55]) R.poner('wooden_bucket_01', [XT + x, F - 0.35, 0], entre(0, 6), { escala: 0.9 });
R.poner('Barrel_01', [XT - 3.4, 4.6, 0], 0.4); R.poner('wooden_crate_01', [XT + 3.5, 4.8, 0], 0.3); R.poner('wooden_crate_02', [XT + 3.5, 4.8, 0.62], 0.9, { escala: 0.8 });
// la escalera detrás de la puerta (se ve al final, cuando se abre): cuarto claro con escalones
const gEsc = new THREE.Group(); gT.add(gEsc); en(gEsc);
caja([2.4, 0.2, 3.0], [PX0 + 0.65, F + 2.3, 1.5], revoqueC); for (const s of [-1, 1]) caja([0.2, 2.2, 3.0], [PX0 + 0.65 + s * 1.2, F + 1.3, 1.5], revoqueC);
caja([2.4, 2.2, 0.1], [PX0 + 0.65, F + 1.3, -0.02], tablas); caja([2.4, 2.2, 0.1], [PX0 + 0.65, F + 1.3, PZ + 0.1], revoqueC);
for (let i = 0; i < 6; i++) caja([2.2, 0.32, 0.22 * (i + 1)], [PX0 + 0.65, F + 0.9 + i * 0.25, 0.11 * (i + 1)], maderaC);
const luzEsc = new THREE.PointLight(0xfff1d0, 0, 0, 2); luzEsc.position.set(PX0 + 0.65, F + 1.4, 2.4); gEsc.add(luzEsc);
en(gT);
// la puerta (bisagra a la izquierda, abre hacia la escalera)
caja([PX1 - PX0 + 0.2, 0.08, 0.12], [(PX0 + PX1) / 2, F - 0.04, PZ + 0.06], madera);
for (const x of [PX0 - 0.05, PX1 + 0.05]) caja([0.1, 0.08, PZ], [x, F - 0.04, PZ / 2], madera);
const hoja = new THREE.Group(); hoja.position.set(PX0, F + 0.05, 0); gT.add(hoja); en(hoja);
const PW = PX1 - PX0;
caja([PW, 0.06, PZ], [PW / 2, 0, PZ / 2], toon([0.42, 0.26, 0.15], 0.72), [0, 0, 0], hoja);
for (const z of [0.75, 1.95]) caja([PW * 0.7, 0.08, 0.8], [PW / 2, -0.02, z], toon([0.36, 0.22, 0.12], 0.72), [0, 0, 0], hoja);
cil(0.045, 0.06, [PW - 0.15, -0.06, 1.3], bronce, 10, hoja);
en(gT);
cartel((PX0 + PX1) / 2, F - 0.06, PZ + 0.35, 1.3, 0.3, 'ESCALERA', crema, '#2a1c14', 0.17);
// candado con cadena (pasador en la pared, a la derecha de la puerta)
const gCand = new THREE.Group(); gT.add(gCand);
caja([0.28, 0.04, 0.06], [0, 0, 0], hierro, [0, 0, 0], gCand);
const cuerpoC = caja([0.14, 0.06, 0.16], [0.12, -0.04, -0.12], bronce, [0, 0, 0], gCand);
const arco = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 16, Math.PI), hierro); arco.rotation.x = Math.PI / 2; arco.position.set(0.12, -0.04, -0.04); gCand.add(arco);
for (let i = 0; i < 6; i++) { const e = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 5, 10), hierro); e.position.set(-0.08 - i * 0.065, -0.04, -0.02 - Math.sin(i / 5 * Math.PI) * 0.06); e.rotation.y = i % 2 ? Math.PI / 2 : 0; gCand.add(e); }
const CAND = new THREE.Vector3(PX1 + 0.05, F - 0.08, 1.35); gCand.position.copy(CAND);
const llave = new THREE.Group(); gT.add(llave); en(llave);
cil(0.035, 0.012, [0, 0, 0.06], bronce, 12, llave).rotation.x = Math.PI / 2; caja([0.018, 0.012, 0.12], [0, 0, -0.03], bronce, [0, 0, 0], llave); caja([0.04, 0.012, 0.02], [0.02, 0, -0.08], bronce, [0, 0, 0], llave);
llave.scale.setScalar(1.6);
en(gT);
// el ascensor: reja de acordeón, cuadrante de pisos y el pozo con la cabina
caja([EX1 - EX0 + 0.24, 0.1, 0.14], [EXC, F - 0.05, EZ + 0.07], hierro); for (const x of [EX0 - 0.06, EX1 + 0.06]) caja([0.12, 0.1, EZ], [x, F - 0.05, EZ / 2], hierro);
caja([EX1 - EX0, 0.3, 4.5], [EXC, F + 0.15, -2.25], oscuro);                                  // frente del pozo bajo el piso
for (const s of [-1, 1]) caja([0.1, 2.4, 12], [EXC + s * (EX1 - EX0) / 2 + s * 0.05, F + 1.4, 2], oscuro);
caja([EX1 - EX0 + 0.2, 0.1, 12], [EXC, F + 2.6, 2], toon([0.16, 0.14, 0.13], 0.8));
const rieles = [-1, 1].map(s => [caja([0.06, 0.06, 2.6], [EXC + s * 0.68, F + 1.5, -1.2], hierro), caja([0.06, 0.06, 2.0], [EXC + s * 0.68, F + 1.5, 1.1], hierro), caja([0.06, 0.06, 3.0], [EXC + s * 0.68, F + 1.5, 3.6], hierro)]);
const rielMal = rieles.map(r => r[1]);
const gCab = new THREE.Group(); gT.add(gCab); en(gCab);
caja([1.36, 1.7, 0.1], [0, 0, 0.05], maderaC, [0, 0, 0], gCab); caja([1.36, 0.08, 2.7], [0, 0.85, 1.4], madera, [0, 0, 0], gCab);
for (const s of [-1, 1]) caja([0.08, 1.7, 2.7], [s * 0.66, 0, 1.4], madera, [0, 0, 0], gCab);
caja([1.36, 1.7, 0.1], [0, 0, 2.75], madera, [0, 0, 0], gCab); caja([0.3, 0.3, 0.05], [0, 0, 2.68], liso([1, 0.9, 0.7], 0.4, [1, 0.85, 0.55], 1.6), [0, 0, 0], gCab);
gCab.position.set(EXC, F + 1.05, 0);
en(gT);
const barras = Array.from({ length: 9 }, (_, i) => caja([0.035, 0.04, EZ - 0.1], [EX0 + 0.08 + i * 0.165, F - 0.07, (EZ - 0.1) / 2], hierro));
const travesanos = [0.3, 1.4, 2.5].map(z => caja([EX1 - EX0, 0.03, 0.03], [EXC, F - 0.08, z], hierro));
const dial = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32, 0, Math.PI), bronce); dial.rotation.x = Math.PI / 2; dial.position.set(EXC, F - 0.05, EZ + 0.3); gT.add(dial);
for (let i = 1; i <= 10; i++) { const a = Math.PI * (1 - (i - 1) / 9), t = texto(String(i), 0.07, '#2a1c14', { padre: gT }); t.position.set(EXC + Math.cos(a) * 0.32, F - 0.07, EZ + 0.3 + Math.sin(a) * 0.32); }
const aguja = new THREE.Group(); aguja.position.set(EXC, F - 0.08, EZ + 0.3); gT.add(aguja); caja([0.025, 0.01, 0.3], [0, 0, 0.15], negro, [0, 0, 0], aguja);
// la mesa larga: máquinas, telas, y bancos detrás
const MESA_Y = 2.3, MZ = I.mesa(XT, MESA_Y, 5.4, 0.8);
caja([5.4 * 1.25 - 0.1, 0.04, 0.7], [XT, MESA_Y - 0.48, 0.55], madera);                      // frente de la mesa (tapa las piernas)
const ASIENTOS = [-3.0, -0.25, 1.15, 2.8];
for (const x of ASIENTOS) { maquina(XT + x + 0.35, MESA_Y + 0.05, MZ); pila(XT + x - 0.35, MESA_Y - 0.1, MZ, 3); }
caja([6.6, 0.4, 0.5], [XT, 3.35, 0.25], madera);                                             // banco
for (const [x, n] of [[-1.7, 6], [1.85, 5], [3.25, 4]]) pila(XT + x, MESA_Y + 0.15, MZ, n);
// adelante: el cajón de retazos (donde empieza) y rollos de tela
const BIN = new THREE.Vector3(XT - 1.25, 1.15, 0);
caja([0.9, 0.6, 0.06], [BIN.x, BIN.y, 0.03], madera); for (const s of [-1, 1]) { caja([0.9, 0.05, 0.6], [BIN.x, BIN.y + s * 0.28, 0.3], madera); caja([0.05, 0.6, 0.6], [BIN.x + s * 0.43, BIN.y, 0.3], madera); }
for (let i = 0; i < 14; i++) caja([entre(0.12, 0.3), entre(0.1, 0.25), 0.05], [BIN.x + entre(-0.33, 0.33), BIN.y + entre(-0.2, 0.2), entre(0.45, 0.66)], de(TELAS), [entre(-0.4, 0.4), entre(-0.4, 0.4), entre(0, 3)]);
for (const [x, y, z] of [[1.3, 0.9, 0.14], [1.55, 1.15, 0.14], [1.42, 1.0, 0.4]]) rollo(XT + x, y, z, 1.3);
R.poner('wooden_crate_01', [XT + 3.0, 0.6, 0], 0.3);
R.suelo([XT - 3.8, -2.5, XT + 3.8, F - 0.2], { hojas: 2.5, papeles: 0.05, piedras: 0, colores: [[0.97, 0.96, 0.92], [0.92, 0.86, 0.72], [0.72, 0.8, 0.92], [0.95, 0.78, 0.8]] });
for (const x of [-1.9, 1.9]) { R.techo('hanging_industrial_lamp', [XT + x, 2.6, 3.55]);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), liso([1, 0.92, 0.75], 0.4, [1, 0.88, 0.62], 2)); b.position.set(XT + x, 2.6, 3.22); gT.add(b); }
const lucesT = []; for (const [yy, kk] of [[1.0, 14], [F - 1.6, 25]]) { const l = new THREE.PointLight(0xffe4bd, kk, 0, 2); l.position.set(XT, yy, 3.1); gT.add(l); lucesT.push([l, kk]); }
const luzFuego = new THREE.PointLight(0xff7a2a, 0, 0, 2); luzFuego.position.set(BIN.x, BIN.y - 0.4, 1.2); gT.add(luzFuego);
// fuego y humo del taller
const llamasT = [[0, 0, 0], [0.25, 0.1, 0], [-0.22, -0.05, 0], [1.9 - 1.25 + 0.6, 1.15, 0.95], [-0.45, 1.2, 0.95], [1.2, 1.25, 0.95]].map((p, i) => ({ m: figura(llamaTex, [1, 1, 1], gT), p, f: i * 1.7 }));
const humoT = Array.from({ length: 16 }, (_, i) => ({ m: figura(bolaTex, [0.16, 0.15, 0.16], gT), x: entre(-3.6, 3.6), y: entre(0, 5), f: i / 16 }));
const chispasE = Array.from({ length: 8 }, (_, i) => ({ m: figura(chispaTex, [1, 1, 1], gT), f: i }));
en(null);

// ============================== CALLE (60) ==============================
const gC = en(new THREE.Group()); mundo.add(gC);
const YF = 16, PISO = 2.7;
caja([30, 40, 0.2], [XC, 6, -0.1], adoquin); caja([30, 3, 0.25], [XC, YF - 1.5, 0.02], vereda);
for (const s of [-1, 1]) caja([3, 40, 0.25], [XC + s * 8.5, 6, 0.02], vereda);
// el edificio: diez pisos, piedra abajo, ladrillo arriba, cornisas en cada piso
caja([18, 6, 2 * PISO], [XC, YF + 3, PISO], revoqueC); caja([18, 6, 8 * PISO], [XC, YF + 3, 2 * PISO + 4 * PISO], ladrillo);
for (let p = 2; p <= 10; p += (p < 3 ? 1 : 3)) caja([18.4, 0.3, 0.25], [XC, YF - 0.1, p * PISO], revoqueC);
caja([19, 0.9, 0.6], [XC, YF - 0.2, 10 * PISO + 0.3], revoqueC);
const VENT_X = [-7, -4.2, -1.4, 1.4, 4.2, 7];
for (let p = 0; p < 10; p++) for (const x of VENT_X) {
  const z = p * PISO + 1.45, arde = p >= 7;
  if (p === 0 && Math.abs(x) < 2) continue;
  caja([1.5, 0.12, 1.75], [XC + x, YF - 0.02, z], revoqueC); caja([1.3, 0.06, 1.55], [XC + x, YF - 0.06, z], arde ? fuegoV : vidrioF);
  caja([0.05, 0.08, 1.55], [XC + x, YF - 0.09, z], hierro); caja([1.6, 0.3, 0.08], [XC + x, YF - 0.15, z - 0.9], revoqueC);
}
caja([3.2, 0.2, 3.0], [XC, YF - 0.05, 1.5], madera); cartel(XC, YF - 0.2, 3.4, 4.6, 0.55, 'ASCH BUILDING', crema, '#2a1c14', 0.28);
// escalera de incendios en la columna de la derecha: tramo de abajo fijo y tramo de arriba (pisos 6 a 9) que se dobla
const EXF = XC + 4.2;
function tramoIncendio(pisos, padre, z0) {
  for (const p of pisos) { const z = p * PISO + 0.2 - z0;
    caja([2.6, 1.0, 0.07], [0, -0.5, z], hierro, [0, 0, 0], padre); caja([2.6, 0.04, 0.04], [0, -1.0, z + 0.9], hierro, [0, 0, 0], padre);
    for (let i = 0; i <= 8; i++) caja([0.025, 0.025, 0.9], [-1.3 + i * 0.325, -1.0, z + 0.45], hierro, [0, 0, 0], padre);
    const esc = caja([0.6, 0.05, PISO * 1.12], [0.6, -0.75, z - PISO / 2], hierro, [rad(-60), 0, 0], padre); esc.rotation.set(0, rad(52), 0); }
}
const gIncA = new THREE.Group(); gIncA.position.set(EXF, YF, 0); gC.add(gIncA); tramoIncendio([1, 2, 3, 4, 5], gIncA, 0);
const Z6 = 6 * PISO;
const gIncB = new THREE.Group(); gIncB.position.set(EXF, YF, Z6); gC.add(gIncB); tramoIncendio([6, 7, 8, 9], gIncB, Z6);
// edificios de al lado
for (const s of [-1, 1]) { caja([6, 34, 14], [XC + s * 13, 6, 7], s < 0 ? revoque : ladrillo);
  for (let y = -8; y < 15; y += 3.4) for (const z of [2, 5, 8, 11]) caja([0.12, 1.2, 1.6], [XC + s * 10, y, z], vidrioF); }
for (const y of [2, 9]) { farol(XC - 7.1, y); farol(XC + 7.1, y); }
R.suelo([XC - 7, -6, XC + 7, YF - 3], { hojas: 0.4, papeles: 0.08, piedras: 0.3 });
// el carro de bomberos (tirado a caballo en 1911: acá solo el carro) y su escalera
const gCarro = new THREE.Group(); gCarro.position.set(XC - 1.6, 8.2, 0); gC.add(gCarro); en(gCarro);
caja([1.6, 4.2, 0.6], [0, 0, 1.3], rojo, [0, 0, 0], gCarro); caja([1.7, 4.3, 0.08], [0, 0, 1.62], bronce, [0, 0, 0], gCarro);
for (const y of [-1.5, 1.5]) for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 24), negro); r.rotation.y = Math.PI / 2; r.position.set(s * 0.9, y, 0.6); gCarro.add(r);
  for (let i = 0; i < 4; i++) caja([0.04, 0.04, 1.05], [s * 0.9, y, 0.6], negro, [i * Math.PI / 4, 0, 0], gCarro); }
const gEscF = new THREE.Group(); gEscF.position.set(0, 1.0, 1.7); gCarro.add(gEscF); en(gEscF);
const LARGO = 15.8;
for (const s of [-1, 1]) caja([0.08, 0.1, LARGO], [s * 0.3, 0, LARGO / 2], maderaC, [0, 0, 0], gEscF);
for (let z = 0.4; z < LARGO; z += 0.45) caja([0.6, 0.05, 0.05], [0, 0, z], maderaC, [0, 0, 0], gEscF);
gEscF.rotation.x = rad(-27);
en(gC);
const llamasC = [];
for (const p of [7, 8, 9]) for (const x of [-4.2, -1.4, 1.4, 7]) llamasC.push({ m: figura(llamaTex, [1, 1, 1], gC), x: XC + x, z: p * PISO + 0.7, f: llamasC.length * 1.3 });
const humoC = Array.from({ length: 18 }, (_, i) => ({ m: figura(bolaTex, [0.18, 0.17, 0.18], gC), x: XC + entre(-7, 7), f: i / 18 }));
const chorro = Array.from({ length: 12 }, (_, i) => ({ m: figura(bolaTex, [0.7, 0.85, 1.2], gC), f: i / 12 }));
const polvo = Array.from({ length: 10 }, (_, i) => ({ m: figura(bolaTex, [0.45, 0.42, 0.4], gC), a: i * 0.63 }));
en(null);

// ============================== MARCHA (120) ==============================
const gM = en(new THREE.Group()); mundo.add(gM);
caja([16, 50, 0.2], [XM, 14, -0.1], adoquin);
for (const s of [-1, 1]) { caja([2.4, 50, 0.25], [XM + s * 5.7, 14, 0.02], vereda);
  for (let i = 0; i < 6; i++) { const y = -6 + i * 7.5, h = entre(9, 14); caja([5, 7.2, h], [XM + s * 9.4, y, h / 2], i % 2 ? ladrillo : revoque);
    for (let z = 2.2; z < h - 1; z += 3) for (const dy of [-2, 0, 2]) caja([0.12, 1.1, 1.6], [XM + s * 6.88, y + dy, z], vidrioF); } }
caja([16, 2, 12], [XM, 40, 6], ladrillo);
for (const y of [0, 8, 16, 24]) { farol(XM - 4.7, y); farol(XM + 4.7, y); }
R.suelo([XM - 4.5, -4, XM + 4.5, 30], { hojas: 0.5, papeles: 0.1, piedras: 0.3 });
// bandera de luto
const gBand = new THREE.Group(); gM.add(gBand); en(gBand);
caja([2.6, 0.04, 0.75], [0, 0, 0], toon([0.08, 0.07, 0.08], 0.8), [0, 0, 0], gBand); for (const s of [-1, 1]) cil(0.03, 3.6, [s * 1.33, 0, -1.4], madera, 8, gBand);
const tB = texto('NUNCA MÁS', 0.3, '#f4ecd8', { ancho: 2.3, padre: gBand }); tB.position.set(0, -0.03, 0);
en(gM);
const paraguas = Array.from({ length: 6 }, () => { const g = new THREE.Group(); gM.add(g);
  const tela = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.32, 10, 1, true), toon([0.06, 0.06, 0.08], 0.7)); tela.rotation.x = Math.PI / 2; tela.position.z = 0.16; g.add(tela);
  const palo = cil(0.015, 1.1, [0, 0, -0.45], hierro, 6); gM.remove(palo); g.add(palo); return g; });
const NL = 1400, lluviaGeo = new THREE.BoxGeometry(0.012, 0.012, 0.45);
const lluvia = new THREE.InstancedMesh(lluviaGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.82, 0.95), transparent: true, opacity: 0.45, depthWrite: false, fog: false }), NL);
const gotasL = Array.from({ length: NL }, () => [XM + entre(-5, 5), entre(-3, 16), entre(0, 9), entre(0, 9)]);
lluvia.frustumCulled = false; gM.add(lluvia);
const o3 = new THREE.Object3D();
en(null);

// ============================== INSPECCIÓN (180) ==============================
const gI = en(new THREE.Group()); mundo.add(gI);
caja([AN + 0.6, 9, 0.2], [XI, 1.25, -0.1], tablas);
paredFondo(XI, AN, F, ALTO, revoque, [[XI - 2.25, XI - 0.95, PZ]]);
costadosTecho(XI, AN, F, ALTO, revoque);
caja([AN, 0.03, 1.1], [XI, F - 0.015, 0.55], toon([0.30, 0.38, 0.30], 0.8)); caja([AN, 0.06, 0.06], [XI, F - 0.05, 1.12], madera);
for (const x of [0.9, 2.9]) I.ventanaY(XI + x, F - 0.01, 2.25, 1.3, 1.45);
cartel(XI - 1.6, F - 0.06, PZ + 0.35, 1.2, 0.3, 'SALIDA', toon([0.15, 0.35, 0.18], 0.8), '#f4ecd8', 0.17);
// puerta de la inspección (se libera y se abre hacia afuera)
const IP0 = XI - 2.25;
caja([1.5, 0.08, 0.12], [XI - 1.6, F - 0.04, PZ + 0.06], madera);
const hojaI = new THREE.Group(); hojaI.position.set(IP0, F + 0.05, 0); gI.add(hojaI); en(hojaI);
caja([1.3, 0.06, PZ], [0.65, 0, PZ / 2], toon([0.25, 0.32, 0.45], 0.72), [0, 0, 0], hojaI); for (const z of [0.75, 1.95]) caja([0.9, 0.08, 0.8], [0.65, -0.02, z], toon([0.2, 0.27, 0.38], 0.72), [0, 0, 0], hojaI);
cil(0.045, 0.06, [1.15, -0.06, 1.3], bronce, 10, hojaI);
en(gI);
caja([2.0, 0.2, 2.9], [XI - 1.6, F + 1.3, 1.45], revoqueC); const luzI = new THREE.PointLight(0xfff1d0, 0, 0, 2); luzI.position.set(XI - 1.6, F + 0.9, 2.2); gI.add(luzI);
caja([1.3, 2.2, 0.1], [XI - 1.6, F + 1.2, -0.02], tablas);
const cadenaI = new THREE.Group(); gI.add(cadenaI);
for (let i = 0; i < 12; i++) { const e = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 5, 10), hierro); e.position.set(XI - 2.2 + i * 0.11, F - 0.09, 1.35 - Math.sin(i / 11 * Math.PI) * 0.12); e.rotation.y = i % 2 ? Math.PI / 2 : 0; cadenaI.add(e); }
caja([0.14, 0.06, 0.16], [XI - 1.55, F - 0.12, 1.15], bronce, [0, 0, 0], cadenaI);
// baldes rojos de incendio y caño de rociadores en el techo
caja([1.8, 0.3, 0.05], [XI + 1.9, F - 0.17, 1.45], madera);
for (let i = 0; i < 4; i++) { cil(0.14, 0.3, [XI + 1.25 + i * 0.43, F - 0.2, 1.63], rojo, 14); }
cartel(XI + 1.9, F - 0.04, 2.0 + 0.1, 1.5, 0.28, 'FUEGO', rojo, '#f4ecd8', 0.15);
const cano = cil(0.05, AN, [XI, 2.6, 3.75], liso([0.45, 0.3, 0.2], 0.4), 10); cano.rotation.y = Math.PI / 2;
const ROC = [-2.4, -1.2, 0, 1.2, 2.4]; for (const x of ROC) { cil(0.03, 0.16, [XI + x, 2.6, 3.65], bronce, 8); cil(0.07, 0.03, [XI + x, 2.6, 3.56], bronce, 10); }
const gotasR = Array.from({ length: 30 }, (_, i) => ({ m: figura(bolaTex, [0.75, 0.9, 1.3], gI), x: ROC[i % 5], a: i * 2.3, f: (i * 0.37) % 1 }));
// mesas de costura de esta fábrica
const MZI = I.mesa(XI + 1.9, 2.6, 2.0, 0.8); maquina(XI + 1.4, 2.65, MZI); maquina(XI + 2.4, 2.65, MZI); pila(XI + 2.95, 2.5, MZI, 5);
R.poner('wooden_crate_01', [XI - 3.2, 4.6, 0], 0.2); R.poner('Barrel_01', [XI + 3.4, 4.4, 0], 0.4);
R.cuadro([XI - 0.2, F - 0.03, 2.4], 0.5, 0.35);
R.suelo([XI - 3.8, -2.5, XI + 3.8, F - 0.2], { hojas: 1.2, papeles: 0.04, piedras: 0, colores: [[0.97, 0.96, 0.92], [0.92, 0.86, 0.72]] });
for (const x of [-1.9, 1.9]) R.techo('hanging_industrial_lamp', [XI + x, 1.6, 3.55]);
I.luces(gI, XI, 1.0, 3.1, 14, F);
// libreta del inspector
const libreta = caja([0.16, 0.03, 0.22], [0, 0, 0], crema);
en(null);

// ============================== JUICIO (240) ==============================
const gJ = en(new THREE.Group()); mundo.add(gJ);
caja([AN + 0.6, 9, 0.2], [XJ, 1.25, -0.1], tablas);
paredFondo(XJ, AN, F, 4.4, maderaOsc, []); costadosTecho(XJ, AN, F, 4.4, maderaOsc);
for (const x of [-2.6, 2.6]) I.ventanaY(XJ + x, F - 0.01, 2.9, 1.1, 1.9);
caja([3.6, 1.0, 1.5], [XJ, 4.4, 0.75], madera); caja([3.8, 1.1, 0.08], [XJ, 4.4, 1.52], maderaC);  // estrado
caja([3.6, 1.0, 0.5], [XJ, 4.9, 0.25], madera);
cartel(XJ, F - 0.04, 3.7, 2.6, 0.4, 'TRIBUNAL', crema, '#2a1c14', 0.22);
// bandera de rayas junto al estrado
cil(0.03, 3.3, [XJ + 2.3, 4.9, 1.65], bronce, 8);
for (let i = 0; i < 7; i++) caja([0.9, 0.02, 0.09], [XJ + 2.75, 4.9, 3.1 - i * 0.09], i % 2 ? plano([0.95, 0.95, 0.93]) : rojo);
caja([0.38, 0.025, 0.36], [XJ + 2.49, 4.89, 2.95], toon([0.12, 0.2, 0.5], 0.8));
// el jurado (baranda a la izquierda) y la baranda del público
caja([2.6, 0.08, 0.9], [XJ - 2.3, 2.9, 0.45], madera); caja([2.7, 0.12, 0.06], [XJ - 2.3, 2.9, 0.92], maderaC);
caja([5, 0.08, 0.8], [XJ + 0.6, 0.5, 0.4], madera); caja([5.1, 0.12, 0.06], [XJ + 0.6, 0.5, 0.82], maderaC);
const mazo = new THREE.Group(); gJ.add(mazo); en(mazo); caja([0.05, 0.05, 0.3], [0, 0, -0.12], madera, [0, 0, 0], mazo); const cabM = cil(0.06, 0.2, [0, 0, 0.04], madera, 10, mazo); cabM.rotation.y = Math.PI / 2; en(gJ);
R.poner('wooden_bookshelf_worn', [XJ - 3.2, F - 0.4, 0], 0); R.poner('potted_plant_01', [XJ + 3.3, 4.6, 0], 0);
const luzJ = []; for (const [yy, kk] of [[1.0, 14], [F - 1.6, 28]]) { const l = new THREE.PointLight(0xffe4bd, kk, 0, 2); l.position.set(XJ, yy, 3.4); gJ.add(l); }
R.suelo([XJ - 3.8, -2.5, XJ + 3.8, F - 0.2], { hojas: 0, papeles: 0.04, piedras: 0 });
en(null);

// ============================== personajes ==============================
const pj = o => personaje({ manos: 'mano_clara', calzado: 'zapato', ...o });
const W1 = pj({ ropa: 'blusa_falda', sombrero: 'panuelo_rojo' });
const W2 = pj({ ropa: 'blusa_falda_marron', sombrero: 'pelo_rodete_marron' });
const W3 = pj({ ropa: 'blusa_falda', sombrero: 'pelo_rodete_gris' });
const W4 = pj({ ropa: 'chaleco', sombrero: 'boina', extras: ['bigote'], calzado: 'bota' });
const W5 = pj({ ropa: 'blusa_falda_marron', sombrero: 'panuelo_azul' });
const CAP = pj({ ropa: 'traje', sombrero: 'bombin', extras: ['bigote'], calzado: 'zapato_marron' });
const ASC = pj({ ropa: 'chaleco_marron', sombrero: 'gorra_azul', calzado: 'bota' });
const B1 = pj({ ropa: 'azul', sombrero: 'casco', extras: ['bigote'], manos: 'mano', calzado: 'bota' });
const B2 = pj({ ropa: 'azul', sombrero: 'casco', manos: 'mano', calzado: 'bota' });
const N1 = pj({ ropa: 'traje_marron', sombrero: 'bombin', calzado: 'zapato_marron' });
const N2 = pj({ ropa: 'vestido', sombrero: 'pelo_rodete_marron' });
const N3 = pj({ ropa: 'camisa', sombrero: 'gorra_marron', calzado: 'bota' });
const INS = pj({ ropa: 'traje_marron', sombrero: 'fedora_gris', extras: ['bigote', 'anteojos'], calzado: 'zapato_marron' });
const FP = pj({ ropa: 'vestido', sombrero: 'pelo_largo_marron' });
const JUEZ = pj({ ropa: 'traje', sombrero: 'pelo_gris', extras: ['barba_bigote_blanca'] });
const O1 = pj({ ropa: 'traje', sombrero: 'galera', extras: ['bigote'] });
const O2 = pj({ ropa: 'traje', sombrero: 'galera', extras: ['barba_bigote_negra'] });
const TODOS = [W1, W2, W3, W4, W5, CAP, ASC, B1, B2, N1, N2, N3, INS, FP, JUEZ, O1, O2];
const oculto = { visible: false };
const COSE = (t, f) => mezclar(ACERCA, POSES.quieto, 0.25 + 0.25 * Math.sin(t * 7 + f));
const CRUZA = [[[-0.27, 1.02], [-0.50, 0.78], [-0.12, 0.84]], [[0.27, 1.02], [0.50, 0.78], [0.12, 0.84]]];
const EMPUJA = [[[-0.27, 1.02], [-0.6, 1.1], [-0.85, 1.25]], [[0.27, 1.02], [0.6, 1.1], [0.85, 1.25]]];
/** Camina de a a b (x, y) entre t0 y t1. Devuelve campos de pose. */
const anda = (t, t0, t1, a, b) => { const u = lin(t, t0, t1), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), fase = Math.hypot(x - a[0], y - a[1]) / 0.62;
  return u > 0 && u < 1 ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };

// ---------- cámara ----------
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
k.shots([
  // TALLER: el capataz cierra el candado
  S(0, [-1.4, 0.4, 2.3], [-1.9, 5.3, 1.65], { des: 0.5 }),
  S(1.35, [-1.6, 2.6, 1.9], [-1.5, 5.4, 1.4], { glide: true, foco: 2.6, des: 1.2 }),
  S(Math.min(leyes1 - 0.5, 3.2), [0.4, -2.6, 2.2], [0.0, 5.5, 1.7], { des: 0.35 }),
  S(c[1], [2.3, -0.3, 2.35], [1.1, 2.6, 0.95], { des: 0.5 }),
  S(telaT - 0.1, [1.15, -0.4, 1.25], [1.45, 1.0, 0.45], { foco: 1.5, des: 1.6 }),
  S(c[2], [-1.6, 2.75, 2.05], [-2.15, 4.8, 1.95]),
  S(abroT - 0.15, [-0.7, 1.4, 2.15], [-1.85, 5.0, 1.65], { des: 0.6 }),
  // el fuego
  S(c[3], [0.0, -1.4, 2.2], [-0.2, 5.4, 2.7], { des: 0.4 }),
  S(cajonT - 0.15, [-0.85, -0.65, 1.3], [-1.25, 1.15, 0.5], { foco: 1.9, des: 1.5 }),
  S(fuegoT + 0.05, [0.7, -2.7, 2.05], [-0.5, 2.6, 1.3], { des: 0.35 }),
  S(c[4], [-0.7, 1.7, 2.1], [-2.0, 5.3, 1.55], { des: 0.5 }),
  S(cerradaT - 0.1, [-1.9, 4.2, 1.45], [-1.42, 5.4, 1.32], { foco: 1.45, des: 2.0 }),
  // el ascensor
  S(c[5], [2.2, 1.7, 2.5], [2.4, 5.8, 1.3], { des: 0.6 }),
  S(otraT - 0.1, [2.4, 4.0, 3.05], [2.4, 5.4, 3.15], { foco: 1.45, des: 1.8 }),
  S(c[6], [2.4, 3.5, 2.3], [2.4, 6.3, 0.0], { des: 0.8 }),
  S(subirT - 0.4, [1.4, 1.0, 2.1], [2.3, 5.2, 1.6], { des: 0.5 }),
  // CALLE
  S(c[7], [XC - 1.0, -13, 2.2], [XC + 1.5, YF, 14], { cut: true, des: 0.3 }),
  S(doblaT - 0.1, [XC + 1.6, -5, 2.0], [XC + 3.6, YF, 19], { des: 0.3 }),
  S(caeT, [XC + 2.0, -10, 2.2], [XC + 3.4, YF, 8], { des: 0.3 }),
  S(c[8], [XC - 3.3, 0.6, 2.15], [XC - 1.4, 8, 2.0], { des: 0.4 }),
  S(lleganT - 0.05, [XC - 0.6, -11, 2.2], [XC - 0.8, YF, 13.5], { des: 0.3 }),
  // TALLER vacío
  S(c[9], [0.7, -2.6, 2.1], [0.0, 4.2, 1.35], { cut: true, des: 0.35 }),
  S(cientoT + 0.6, [-0.3, 0.6, 1.75], [-0.4, 3.4, 1.15], { glide: true, des: 0.5 }),
  // MARCHA
  S(c[10], [XM + 0.4, -3.6, 2.2], [XM, 6, 2.3], { cut: true, des: 0.35 }),
  S(lluviaT - 0.2, [XM - 1.6, -1.2, 1.6], [XM - 0.3, 4.5, 2.9], { des: 0.4 }),
  // INSPECCIÓN
  S(c[11], [XI + 0.4, -2.5, 2.15], [XI, 5.5, 1.6], { cut: true, des: 0.4 }),
  S(fabricaT - 0.1, [XI - 1.0, 1.6, 2.0], [XI - 1.0, 5.3, 1.45], { des: 0.6 }),
  S(c[12], [XI + 0.2, 1.0, 2.1], [XI + 0.1, 3.6, 1.95]),
  S(incendioT - 0.15, [XI + 0.9, 0.1, 2.15], [XI - 0.5, 3.9, 1.8], { des: 0.6 }),
  // JUICIO
  S(c[13], [XJ - 0.2, -3.8, 2.25], [XJ - 0.1, 4.5, 2.1], { cut: true, des: 0.35 }),
  S(absuelveT - 0.15, [XJ + 0.2, 1.7, 2.6], [XJ, 4.6, 2.45]),
  S(duenosT - 0.1, [XJ + 0.9, -0.9, 2.0], [XJ + 1.3, 1.9, 1.8], { des: 0.6 }),
  // INSPECCIÓN: las leyes
  S(c[14], [XI + 0.8, -0.2, 2.0], [XI + 0.5, 2.8, 3.5], { cut: true, des: 0.6 }),
  S(simuT - 0.15, [XI - 0.2, -2.5, 2.1], [XI - 0.7, 5.5, 1.5], { des: 0.35 }),
  S(puertasT - 0.1, [XI - 0.9, 2.1, 1.95], [XI - 1.6, 5.6, 1.4], { des: 0.6 }),
  S(c[15], [XI + 0.3, 0.9, 2.1], [XI - 0.1, 3.3, 1.95]),
  S(primeraT - 0.1, [XI - 0.3, -0.9, 2.2], [XI - 0.1, 3.3, 2.0], { des: 0.5 }),
  // TALLER: la puerta se abre
  S(c[16], [-0.5, 1.3, 2.1], [-2.0, 5.4, 1.55], { cut: true, des: 0.5 }),
  S(abriendoT - 0.3, [-1.2, 1.5, 2.05], [-2.0, 6.2, 1.55], { des: 0.5 }),
  S(END - 0.6, [-1.7, 2.5, 1.95], [-2.1, 6.6, 1.5], { glide: true, des: 0.6 }),
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size, html) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px';
  if (html) { o.el.innerHTML = html; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '1000px'; o.el.style.lineHeight = '1.1'; } return o; };
{ const ny = grande('NUEVA YORK, 1911', c[1] + 0.05, c[2] - 0.1, 76, 'NUEVA YORK<br>1911'); ny.off = [540, 1300]; }
grande('146', cientoT, c[10] - 0.1, 110, '146<br><span style="font-size:58px">TRABAJADORES</span>');
grande('1933', primeraT, c[16] - 0.1, 70, 'MINISTRA DE TRABAJO<br>1933');
tag({ text: 'Capataz', en: () => CAP.punto(0, 1.95), off: [200, -230], from: c[2] + 0.1, to: abroT - 0.2 });
tag({ text: '8.º piso', en: [BIN.x, BIN.y, 0.9], off: [180, -260], from: cajonT + 0.3, to: fuegoT });
tag({ text: 'Cerrada con llave', en: [CAND.x, CAND.y, CAND.z], off: [-60, -330], from: cerradaT + 0.1, to: c[5] - 0.1 });
tag({ text: 'Escalera de incendios', en: [EXF, YF - 1, Z6 + 3 * PISO], off: [-120, -260], from: c[7] + 0.4, to: doblaT - 0.2 });
tag({ text: '9.º piso', en: [XC - 1.4, YF, 8 * PISO + 1.4], off: [-210, -120], from: lleganT + 0.2, to: c[9] - 0.1 });
tag({ text: 'Escalera', en: () => mundo.localToWorld(new THREE.Vector3(XC - 1.6, 8.2 + 1.0 + Math.sin(rad(27)) * LARGO, 1.7 + Math.cos(rad(27)) * LARGO)), off: [230, 60], from: lleganT + 0.3, to: c[9] - 0.1 });
tag({ text: 'Inspector', en: () => INS.punto(0, 1.95), off: [-200, -210], from: c[11] + 0.3, to: fabricaT - 0.2 });
tag({ text: 'Testigo del incendio', en: () => FP.punto(0, 1.95), off: [150, -230], from: incendioT - 0.3, to: c[13] - 0.1 });
tag({ text: 'Los dueños', en: () => O1.punto(0, 1.95), off: [-100, -260], from: duenosT, to: c[14] - 0.1 });
tag({ text: 'Rociadores', en: [XI + 0.5, 2.6, 3.6], off: [160, 260], from: rociT, to: simuT - 0.2 });
tag({ text: 'Sin llave', en: [XI - 1.6, F, 1.4], off: [60, -330], from: puertasT + 0.15, to: c[15] - 0.1 });

// ---------- sonidos ----------
sfx(0.1, 'clang', 0.5); sfx(0.9, 'tap', 0.4); sfx(1.6, 'clang', 0.45);
for (let t = c[1] + 0.2; t < c[2]; t += 0.5) sfx(t, 'drill', 0.12);
sfx(rieT, 'pop', 0.3); sfx(c[3] + 0.3, 'tap', 0.4); sfx(FUEGO0, 'puff', 0.6); sfx(fuegoT, 'riser_to', 0.5); sfx(fuegoT + 0.2, 'hiss', 0.5);
sfx(c[4] + 0.3, 'step', 0.4); sfx(c[4] + 0.6, 'step', 0.4); for (let t = cerradaT - 0.5; t < cerradaT + 0.6; t += 0.17) sfx(t, 'clang', 0.35);
sfx(c[5] + 0.2, 'clang', 0.5); sfx(c[5] + 0.5, 'roll', 0.3); sfx(otraT, 'roll', 0.3);
sfx(rielesT, 'clang', 0.7); sfx(rielesT + 0.1, 'hiss', 0.5); sfx(subirT, 'thud', 0.5);
sfx(c[7] + 0.1, 'hiss', 0.4); sfx(doblaT, 'clang', 0.6); sfx(caeT + 0.5, 'boom', 0.6); sfx(caeT + 0.55, 'clang', 0.6);
sfx(c[8] + 0.2, 'roll', 0.35); sfx(lleganT - 0.3, 'splash', 0.3);
sfx(c[10] + 0.1, 'splash', 0.25); for (let t = c[10] + 0.3; t < c[11]; t += 0.5) sfx(t, 'step', 0.3);
sfx(fabricaT, 'clang', 0.35); sfx(absuelveT + 0.1, 'thud', 0.7); sfx(absuelveT + 0.45, 'thud', 0.5);
sfx(rociT, 'splash', 0.5); sfx(puertasT + 0.1, 'clang', 0.4); sfx(primeraT, 'riser', 0.4);
sfx(c[16] + 0.4, 'clang', 0.4); sfx(abriendoT - 0.2, 'thud', 0.4); sfx(abriendoT + 0.1, 'whoosh', 0.4);
k.sacudir(caeT + 0.5, 0.1, 0.6);

// ============================== línea de tiempo ==============================
const tmp = new THREE.Vector3();
const fuegoK = t => (t > c[9] ? 0 : prog(t, FUEGO0, FUEGO0 + 0.4) * 0.45 + prog(t, fuegoT, c[6]) * 0.55);

function taller(t) {
  const fin = t >= c[16], vacio = t >= c[9] && t < c[16], kf = fuegoK(t);
  ponerHora(agujasT, 4, fin ? 15 : Math.min(40, 36 + 4 * prog(t, c[3], c[3] + 1)));
  // luces: normales, con fuego (naranja), vacío (más bajas)
  lucesT.forEach(([l, kk]) => { l.intensity = kk * (vacio ? 0.45 : 1) * (1 - 0.3 * kf); });
  luzFuego.intensity = kf * (60 + 15 * Math.sin(t * 17));
  llamasT.forEach((l, i) => { const on = i < 3 ? prog(t, FUEGO0 + i * 0.12, FUEGO0 + 0.4) * 0.6 + kf * 0.5 : prog(t, fuegoT + (i - 3) * 0.35, fuegoT + 1.0 + (i - 3) * 0.35) * (kf > 0 ? 0.75 : 0);
    const p = i < 3 ? [BIN.x + l.p[0], BIN.y + l.p[1], 0.62] : [XT + l.p[0], l.p[1] + MESA_Y - 1.15, MZ + 0.4];
    llamaEn(l.m, t, p[0], p[1], p[2], on * (kf > 0 ? 1 : 0), l.f); });
  humoT.forEach((h, i) => { const u = ((t * 0.12) + h.f) % 1, kh = vacio ? 0.25 : kf;
    ver(h.m, kh > 0.03, XT + h.x + 0.3 * Math.sin(t * 0.4 + i), h.y, 3.2 + 0.4 * u, (1.0 + 0.8 * u) * kh + 0.2, (0.7 + 0.5 * u) * kh + 0.15, (vacio ? 0.35 : 0.75) * kh); });
  // candado y puerta
  const tiembla = t > c[4] + 0.6 && t < c[5] ? 0.03 * Math.sin(t * 60) : 0;
  const suelta = fin ? prog(t, abriendoT - 0.7, abriendoT - 0.35) : 0;
  gCand.visible = !fin || suelta < 1; gCand.position.set(CAND.x + tiembla, CAND.y, CAND.z - suelta * 1.3); gCand.rotation.y = suelta * 2;
  hoja.rotation.z = fin ? 1.45 * prog(t, abriendoT - 0.3, abriendoT + 0.45) : tiembla * 0.4;
  luzEsc.intensity = fin ? 30 * prog(t, abriendoT - 0.3, abriendoT + 0.3) : 0;
  // ascensor: cabina (z), reja y cuadrante
  let cz = 0, abre = 0, rot = 0;
  if (t < c[4]) { cz = 0; abre = 1; }
  else if (t < c[5]) { cz = 0; abre = 1 - prog(t, c[5] - 0.35, c[5] - 0.05); }
  else if (t < c[6]) { const u = (t - c[5]); cz = u < 1.2 ? -3.2 * prog(t, c[5], c[5] + 1.0) : -3.2 + 3.2 * prog(t, c[5] + 1.4, c[6]); abre = 0; }
  else if (t < c[7]) { cz = lerp(-0.4, -1.5, prog(t, rielesT - 0.1, rielesT + 0.3)) + (t > rielesT ? 0.03 * Math.sin(t * 40) * (1 - prog(t, rielesT, rielesT + 0.8)) : 0); abre = 0; }
  if (vacio) { cz = -1.5; abre = 0; } if (fin) { cz = 0; abre = 0; }
  gCab.position.z = cz;
  barras.forEach((b, i) => { b.position.x = lerp(EX0 + 0.08 + i * 0.165, EX1 - 0.25 + i * 0.02, abre); });
  const piso = t < c[5] ? 9 : t < c[6] ? 9 - 8 * clamp01(-cz / 3.2) : t < c[7] && t < rielesT ? 9 - 8 * clamp01(-cz / 3.2) : 6.5 + 0.15 * Math.sin(t * 25);
  aguja.rotation.y = -Math.PI / 2 + (piso - 1) / 9 * Math.PI;
  const malo = t > rielesT && !fin; rielMal.forEach((r, i) => { r.rotation.y = malo ? (i ? -1 : 1) * 0.12 * prog(t, rielesT, rielesT + 0.4) : 0; });
  chispasE.forEach((s, i) => { const on = t > rielesT - 0.05 && t < c[7] && Math.sin(t * 31 + i * 2) > 0; ver(s.m, on, EXC + (i % 2 ? 0.68 : -0.68), F + 1.4, 0.6 + 0.4 * Math.sin(i + t * 5), 0.25 + 0.1 * Math.sin(t * 23 + i)); s.m.material.rotation = t * 7 + i; });

  // ---- personajes ----
  if (vacio) { [W1, W2, W3, W4, W5, CAP, ASC].forEach(p => p.posar(oculto)); llave.visible = false; return; }
  // costureras: sentadas detrás de la mesa, cosen; con el fuego se paran
  const SEAT = [[W1, ASIENTOS[0]], [W2, ASIENTOS[1]], [W3, ASIENTOS[2]], [W4, ASIENTOS[3]]];
  if (fin) {                                                                                 // el final: salen por la puerta
    [[W1, -0.4, 4.7], [W2, -3.0, 4.5], [W3, 0.3, 4.3]].forEach(([P, x, y], i) => {
      const t0 = abriendoT + 0.1 + i * 0.35, sale = t > t0;
      P.posar(vivo(sale ? { ...anda(t, t0, t0 + 1.8, [x, y], [-2.1, 6.4]), cara: 'feliz' } : { x, y, cara: t > abriendoT - 0.3 ? 'sorpresa' : 'normal', brazos: t > abriendoT ? ARRIBA : 'quieto' }, t, i));
      if (sale && t > t0 + 1.8) P.posar(oculto); });
    W4.posar(oculto); W5.posar(oculto); CAP.posar(oculto); ASC.posar(oculto); llave.visible = false; return;
  }
  SEAT.forEach(([P, x], i) => {
    const para = prog(t, fuegoT - 0.1 + i * 0.08, fuegoT + 0.25 + i * 0.08), base = { x: XT + x, y: 2.95 };
    if (t < fuegoT - 0.1) { P.posar(vivo({ ...base, alto: -0.48, cara: t > c[2] && t < c[3] ? 'serio' : i % 2 ? 'normal' : 'neutro', brazos: COSE(t, i * 1.3) }, t, i)); return; }
    if (t < c[4]) { P.posar(vivo({ ...base, alto: lerp(-0.48, 0, para) + hop(t, fuegoT + 0.25 + i * 0.08, 0.12, 0.3), cara: 'sorpresa', brazos: mezclar(COSE(t, i), ARRIBA, para) }, t, i)); return; }
    if (i < 2) {                                                                               // W1, W2: a la puerta, y después al ascensor
      const meta = i ? [-0.95, 4.45] : [-2.45, 4.75];
      if (t < c[5]) { const pose = anda(t, c[4] + 0.05, c[4] + 0.75, [base.x, base.y], meta); P.posar(vivo({ ...pose, cara: t > cerradaT ? 'triste' : 'sorpresa', brazos: pose.brazos || EMPUJA }, t, i)); }
      else { const m2 = i ? [EXC - 1.6, 4.3] : [EXC - 0.95, 4.8]; const pose = anda(t, c[5] + 0.3, c[6] - 0.2, meta, m2);
        P.posar(vivo({ ...pose, cara: t > rielesT ? 'triste' : 'sorpresa', brazos: pose.brazos || (t > subirT - 0.5 ? TAPA : ARRIBA) }, t, i)); }
    } else {                                                                                   // W3, W4: entran a la cabina y bajan
      const meta = i === 2 ? [EXC - 0.3, 4.75] : [EXC + 0.35, 4.85], dentro = i === 2 ? [EXC - 0.3, F + 0.85] : [EXC + 0.3, F + 1.25];
      if (t < c[5] - 0.6) { const pose = anda(t, c[4] + 0.05, c[4] + 1.0, [base.x, base.y], meta); P.posar(vivo({ ...pose, cara: 'sorpresa', brazos: pose.brazos || ARRIBA }, t, i)); }
      else if (t < c[5] + 1.2) { const pose = anda(t, c[5] - 0.6, c[5] - 0.25, meta, dentro); P.posar(vivo({ ...pose, alto: (pose.alto || 0) + gCab.position.z, cara: 'serio', brazos: pose.brazos || CRUZA }, t, i)); }
      else P.posar(oculto);
    }
  });
  W5.posar(oculto);
  // ascensorista: en la cabina
  const enCab = t > c[4] && t < c[7];
  ASC.posar(enCab ? vivo({ x: EXC + 0.4, y: F + 0.75, alto: gCab.position.z, cara: t > rielesT ? 'sorpresa' : 'serio', brazos: t > rielesT ? ARRIBA : mezclar(POSES.quieto, ACERCA, 0.6) }, t, 6) : oculto);
  // capataz: cierra el candado, se ríe con la llave, y con el fuego se va
  llave.visible = false;
  if (t < c[3] + 0.4) {
    const ciera = t < c[2], br = ciera ? mezclar(ACERCA, POSES.quieto, 0.15 + 0.15 * Math.sin(t * 9) * (t < 1.8 ? 1 : 0)) : mezclar(POSES.saludo, POSES.quieto, 0.1 + 0.1 * Math.sin(t * 8));
    const rie = t > rieT - 0.1 && t < c[3];
    CAP.posar(vivo({ x: XT - 2.15, y: 4.75, cara: rie ? 'feliz' : ciera ? 'serio' : 'canchero', brazos: br, alto: rie ? 0.05 * Math.abs(Math.sin(t * 13)) : 0, ladeo: rie ? 6 * Math.sin(t * 13) : 0 }, rie ? t * 0.3 : t, 5));
    const h = manoMundo(CAP, br); llave.visible = true; llave.position.set(h.x + 0.02, h.y - 0.06, h.z + (ciera ? 0 : 0.12)); llave.rotation.set(0, ciera ? Math.PI / 2 : 0, 0);
  } else if (t < c[4]) CAP.posar(vivo({ ...anda(t, c[3] + 0.4, c[4], [XT - 2.15, 4.75], [XT - 4.6, 4.6]), cara: 'sorpresa' }, t, 5));
  else CAP.posar(oculto);
}

function calle(t) {
  const kc = 0.8 + 0.2 * prog(t, c[7], c[9]);
  llamasC.forEach(l => llamaEn(l.m, t, l.x, YF - 0.25, l.z, kc * (1.1 + 0.2 * Math.sin(l.f)), l.f));
  humoC.forEach((h, i) => { const u = ((t * 0.09) + h.f) % 1; ver(h.m, true, h.x + 1.5 * Math.sin(u * 4 + i), YF - 0.8 - 2 * u, 7 * PISO + 2 + 12 * u, 3.5 + 5 * u, 3.5 + 5 * u, 0.8 * (1 - u * u)); });
  // la escalera de incendios: se dobla hacia la calle y se cae
  const dob = prog(t, doblaT - 0.2, doblaT + 0.5), cae = prog(t, caeT, caeT + 0.55) ** 2;
  gIncB.rotation.x = rad(12) * dob + rad(55) * cae; gIncB.position.set(EXF, YF - 2.5 * cae, Z6 - (Z6 - 1.5) * cae);
  gIncB.visible = t < caeT + 0.55 || t > c[8] - 999;
  polvo.forEach((p, i) => { const u = (t - caeT - 0.55) / 1.4; ver(p.m, u > 0 && u < 1, EXF + Math.cos(p.a) * 2.5 * Math.sqrt(u), YF - 3 + Math.sin(p.a) * 1.2, 0.6 + 1.6 * u, 1.2 + 2 * u, 1.2 + 2 * u, 0.7 * (1 - u)); });
  // la escalera de los bomberos se estira y se queda corta
  gEscF.scale.z = t < c[8] ? 0.35 : 0.35 + 0.65 * prog(t, c[8] + 0.2, lleganT + 0.2);
  chorro.forEach((h, i) => { const u = ((t * 0.8) + h.f) % 1, on = t > c[8] + 0.3;
    const x = XC - 1.4, y = lerp(8.5, YF - 1.2, u), z = 4 + 13 * Math.sin(u * Math.PI * 0.85) - 2 * u; ver(h.m, on, x, y, z, 0.6, 0.6, 0.6); });
  // bomberos y gente que mira
  const ve = t >= c[8] - 0.2;
  B1.posar(vivo({ x: XC - 0.3, y: 6.2, cara: t > lleganT ? 'triste' : 'serio', brazos: t > lleganT ? TAPA : POSES.senala }, t, 7));
  B2.posar(vivo({ x: XC - 2.9, y: 6.6, cara: 'sorpresa', brazos: ARRIBA }, t, 8));
  N1.posar(vivo({ x: XC + 1.6, y: 3.2, cara: 'sorpresa', brazos: t > caeT ? TAPA : ARRIBA, alto: hop(t, caeT + 0.5, 0.15, 0.35) }, t, 9));
  N2.posar(vivo({ x: XC + 2.6, y: 5.0, cara: 'triste', brazos: TAPA }, t, 10));
  N3.posar(vivo({ x: XC - 4.6, y: 2.4, cara: 'sorpresa', brazos: SENALA_IZQ.map(a => a.map(p => [-p[0], p[1]])) }, t, 11));
}

function marcha(t) {
  const MAR = [[W1, -1.3, 3.0], [W2, 1.3, 3.1], [W3, -2.0, 5.0], [W4, 0.0, 5.2], [W5, 2.0, 5.0], [N2, -1.1, 7.0], [N3, 1.2, 7.2], [N1, 0, 9.0]];
  const av = (t - c[10]) * 0.55;
  MAR.forEach(([P, x, y], i) => { const yy = y - av, fase = av / 0.62 + i * 0.37;
    P.posar(vivo({ x: XM + x, y: yy, cara: i % 3 ? 'triste' : 'serio', piernas: piernasCaminando(fase), brazos: i < 2 ? ARRIBA.map((a, j) => j === (i ? 0 : 1) ? a : POSES.quieto[j]) : brazosCaminando(fase), alto: 0.03 * Math.abs(Math.sin(fase * 2 * Math.PI)) }, t, i));
    const pi = i - 2; if (pi >= 0 && pi < paraguas.length) { paraguas[pi].position.set(XM + x + 0.15, yy, 3.15); paraguas[pi].rotation.y = 0.12 * Math.sin(t * 2 + i); } });
  gBand.position.set(XM, 3.05 - av, 3.2); gBand.rotation.x = 0.05 * Math.sin(t * 3);
  gotasL.forEach((g, i) => { const z = ((g[2] - t * 11) % 9 + 9) % 9; o3.position.set(g[0], g[1], z); o3.rotation.set(0.15, 0, 0); o3.updateMatrix(); lluvia.setMatrixAt(i, o3.matrix); });
  lluvia.instanceMatrix.needsUpdate = true;
}

function inspeccion(t) {
  const leyes = t >= c[14];
  const libre = leyes && t > puertasT - 0.1;
  cadenaI.visible = !libre;
  hojaI.rotation.z = libre ? 1.3 * prog(t, puertasT, puertasT + 0.5) : 0;
  luzI.intensity = libre ? 25 * prog(t, puertasT, puertasT + 0.4) : 0;
  gotasR.forEach((g, i) => { const u = ((t * 1.3) + g.f) % 1, on = leyes && t > rociT - 0.1 && t < c[15];
    ver(g.m, on, XI + g.x + Math.cos(g.a) * 0.9 * u, 2.6 + Math.sin(g.a) * 0.6 * u, 3.5 - 3.3 * u, 0.14, 0.22, 0.9); });
  // el inspector y la joven ante la puerta encadenada
  if (!leyes) {
    const anota = t > fabricaT;
    INS.posar(vivo({ x: XI - 0.7, y: 4.0, cara: anota ? 'serio' : 'normal', brazos: anota ? mezclar(POSES.quieto, ACERCA, 0.7) : POSES.senala.map(a => a.map(p => [-p[0], p[1]])) }, t, 12));
    const h = manoMundo(INS, anota ? mezclar(POSES.quieto, ACERCA, 0.7) : POSES.quieto); libreta.visible = anota; libreta.position.set(h.x, h.y - 0.05, h.z + 0.08);
    FP.posar(vivo(t < c[12] ? { ...anda(t, c[11], c[12], [XI + 1.8, 3.2], [XI + 0.35, 3.3]), cara: 'serio' } : { x: XI + 0.35, y: 3.3, cara: t > incendioT ? 'triste' : 'serio', brazos: t > incendioT ? 'quieto' : SENALA_IZQ }, t, 13));
    W2.posar(vivo({ x: XI + 1.9, y: 3.25, alto: -0.48, cara: 'triste', brazos: COSE(t, 1) }, t, 1));
    W4.posar(oculto); W5.posar(oculto);
  } else {
    libreta.visible = false;
    INS.posar(vivo({ x: XI + 2.4, y: 4.4, cara: 'canchero', brazos: 'jarras' }, t, 12));
    const ministra = t >= c[15];
    FP.posar(vivo({ x: XI - 0.1, y: 3.3, cara: ministra ? 'feliz' : 'sonrisa', brazos: ministra ? (t > primeraT ? ARRIBA : 'saludo') : 'quieto', alto: hop(t, primeraT, 0.1, 0.35) }, t, 13));
    // simulacro: en fila hacia la puerta (que ahora abre)
    [[W2, -1.0, 4.1], [W4, -0.5, 3.6], [W5, 0.0, 3.0]].forEach(([P, x, y], i) => { const t0 = simuT - 0.1 + i * 0.25;
      const pose = t < t0 ? { x: XI + x, y } : anda(t, t0, t0 + 2.4, [XI + x, y], [XI - 1.6, 5.8]);
      P.posar(t > t0 + 2.4 ? oculto : vivo({ ...pose, cara: 'normal' }, t, i)); });
  }
}

function juicio(t) {
  const golpe = t > absuelveT ? Math.max(0, Math.sin(Math.min((t - absuelveT) * 9, Math.PI))) : 0;
  const brJ = mezclar(POSES.quieto, POSES.saludo, t > absuelveT - 0.4 ? 1 - golpe * 0.6 : 0.2);
  JUEZ.posar(vivo({ x: XJ, y: 4.85, alto: 0.55, cara: 'serio', brazos: brJ }, t, 14));
  const h = manoMundo(JUEZ, brJ); mazo.position.set(h.x, h.y - 0.08, h.z + 0.05); mazo.rotation.x = -0.6 * golpe;
  O1.posar(vivo({ x: XJ + 1.0, y: 1.6, cara: t > absuelveT + 0.2 ? 'canchero' : 'serio', brazos: t > absuelveT + 0.2 ? 'jarras' : 'quieto' }, t, 15));
  O2.posar(vivo({ x: XJ + 2.0, y: 1.95, cara: t > absuelveT + 0.3 ? 'feliz' : 'serio', brazos: 'quieto' }, t, 16));
  N1.posar(vivo({ x: XJ - 2.8, y: 3.4, cara: 'serio', escala: 0.8 }, t, 9));
  N3.posar(vivo({ x: XJ - 1.85, y: 3.5, cara: 'neutro', escala: 0.8 }, t, 11));
  W1.posar(vivo({ x: XJ - 1.3, y: -0.2, cara: t > absuelveT + 0.1 ? 'enojado' : 'triste', brazos: t > absuelveT + 0.2 ? TAPA : 'quieto' }, t, 0));

}

k.run(t => {
  const x = camera.position.x, on = X => Math.abs(x - X) < 30;
  TODOS.forEach(p => p.posar(oculto)); libreta.visible = false;
  gT.visible = on(XT); gC.visible = on(XC); gM.visible = on(XM); gI.visible = on(XI); gJ.visible = on(XJ);
  if (on(XT)) taller(t); else llave.visible = false;
  if (on(XC)) calle(t);
  if (on(XM)) marcha(t);
  if (on(XI)) inspeccion(t);
  if (on(XJ)) juicio(t);
});
