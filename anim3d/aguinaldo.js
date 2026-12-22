// "Cerraron el país 3 DÍAS para no pagar el aguinaldo… y terminaron pagando" (@lavozdelaburo, lote lvdl-2, orden 9).
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Decorados, uno al lado del otro en x:
//   CALLE (0): la cuadra de comercios con persianas (gancho; el cierre; Rosario; las persianas que suben; el pago).
//   TIENDA (60): adentro de la tienda: el sobre, la burla del dueño, el decreto, la alcancía, el calendario, la ocupación.
//   BOLSA (-60): la asamblea de empresarios.
//   FRIGORÍFICO (120): frigorífico, puerto y tren, parados.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, back, popIn, hop, settle, vivo, camina, habla, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';

const k = await montar('aguinaldo');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(11), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TX = 60, BX = -60, FX = 120;

// ---------- tiempos ----------
const prometT = at('prometieron'), patT = at('patrones', c[0]), cerrT = at('cerraron', c[0]), pagarloT = at('pagarlo', c[0]);
const juegoT = at('juego', c[1]), mesT = at('mes', c[1]);
const emplT = at('empleado', c[2]), festT = at('festeja', c[2]), duenoT = at('dueño', c[2]), rieT = at('rie', c[2]), regaloT = at('regalo', c[2]), persT = at('persiana', c[2]);
const decrT = at('decreto', c[3]), docT = at('doceava', c[3]), cobrT = at('cobrado', c[3]);
const alcT = at('alcancia', c[4]), guardaT = at('guarda', c[4]), dicT = at('diciembre', c[4]), rompeT = at('rompe', c[4]);
const empresT = at('empresarios', c[5]), bolsaT = at('bolsa', c[5]), noT = at('no', bolsaT), pagar5T = at('pagar', c[5]);
const ultT = at('ultimo', c[6]), nadieT = at('nadie', c[6]), paga6T = at('paga', nadieT);
const semT = at('semana', c[7]), tampT = at('tampoco', c[7]);
const entranT = at('entran', c[8]), vanT = at('van', c[8]);
const frigT = at('frigorificos', c[9]), puertoT = at('puerto', c[9]), trenT = at('trenes', c[9]), paraT = at('para', trenT);
const redT = at('redoblan', c[10]), tresT = at('tres', c[10]), cerradoT = at('cerrado', c[10]);
const fabT = at('fabricas', c[11]), abajoT = at('abajo', c[11]);
const rosT = at('rosario', c[12]), panT = at('pan', c[12]), lecheT = at('leche', c[12]), hieloT = at('hielo', c[12]);
const vendeT = at('vende', c[13]), maqT = at('maquina', c[13]), ganaT = at('gana', c[13]);
const subenT = at('suben', c[14]), reclT = at('reclamando', c[14]);
const primT = at('primeras', c[15]), aceptT = at('aceptar', c[15]);
const cedenT = at('ceden', c[16]), leyT = at('ley', c[16]), permT = at('permanente', c[16]);
const subioT = at('subio', c[17]), pagar17T = at('pagar', c[17]);

// ---------- materiales, piezas y objetos ----------
const [adoquin, vereda, ladrillo, chapa, tablas, rev0, rev1, rev2, muro, piso, asfalto] = await Promise.all([
  L.pbr('cobblestone_01', 0.8), L.pbr('asphalt_02', 0.25, [1.05, 1.0, 0.95]), L.pbr('brick_wall_001', 0.3),
  L.pbr('corrugated_iron', 0.6, [0.62, 0.64, 0.66]), L.pbr('brown_planks_05', 0.4),
  L.pbr('beige_wall_001', 0.25, [1.0, 0.86, 0.66]), L.pbr('beige_wall_001', 0.25, [0.78, 0.86, 0.80]), L.pbr('beige_wall_001', 0.25, [1.0, 0.74, 0.62]),
  L.pbr('beige_wall_001', 0.3, [1.05, 0.95, 0.80]), L.pbr('brown_planks_05', 0.3, [1.25, 1.1, 0.9]), L.pbr('asphalt_02', 0.3)]);
const marco = liso([0.10, 0.16, 0.14], 0.5), vidrio = liso([0.03, 0.04, 0.05], 0.06, [1.0, 0.62, 0.30], 0.25), hierro = liso([0.05, 0.05, 0.05], 0.4);
const crema = toon([0.96, 0.90, 0.74], 0.8), madera = toon([0.55, 0.34, 0.18], 0.7), oro = toon([1.0, 0.78, 0.20], 0.75), verdeBillete = toon([0.45, 0.70, 0.42], 0.75);
const persianaMat = toon([0.62, 0.66, 0.70], 0.7), papel = toon([0.98, 0.96, 0.90], 0.85), rosa = toon([0.98, 0.62, 0.70], 0.78);
await Promise.all([L.cargarPiezas(), L.cargarObjetos(['Barrel_01', 'wooden_crate_01', 'old_military_crate', 'metal_trash_can', 'hand_truck', 'modular_electricity_poles', 'industrial_wall_lamp', 'wooden_bucket_01'])]);
const { bolaTex, chispaTex, cruzTex, figura, ver, manoMundo } = efectos(L);
const { arbol, HOJA, copas, mecer } = decorado(L, { marco, vidrio, repisa: ladrillo });
const bola = (mat, loc, r, padre) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat); m.position.set(...loc); m.castShadow = true; (padre || mundo).add(m); return m; };

// ============================== CALLE: la cuadra de comercios ==============================
const gCalle = en(new THREE.Group()); mundo.add(gCalle);
caja([40, 34, 0.2], [0, 0, -0.1], adoquin);
caja([40, 3.4, 0.28], [0, 4.4, 0.04], vereda); caja([40, 0.14, 0.3], [0, 2.72, 0.04], vereda);
// comercios: x, ancho, alto, nombre, revoque, color del letrero
const LOCALES = [
  { x: -13.2, w: 5.0, h: 5.6, nombre: 'SASTRERÍA', mat: toon([0.96, 0.78, 0.62], 0.72), col: '#2a4f8a' },
  { x: -7.4, w: 5.2, h: 5.0, nombre: 'PANADERÍA', mat: toon([0.98, 0.90, 0.68], 0.72), col: '#8a3a1d' },
  { x: 0, w: 7.6, h: 7.6, nombre: 'TIENDA', mat: toon([0.80, 0.88, 0.84], 0.72), col: '#b5231d', grande: true },
  { x: 7.5, w: 5.0, h: 5.2, nombre: 'ALMACÉN', mat: toon([0.98, 0.80, 0.70], 0.72), col: '#1d5a32' },
  { x: 13.3, w: 5.2, h: 5.8, nombre: 'FERRETERÍA', mat: toon([0.86, 0.84, 0.95], 0.72), col: '#4a2a6a' }];
const FONDO_NICHO = [toon([0.95, 0.85, 0.62], 0.8), toon([0.92, 0.78, 0.60], 0.8), toon([0.88, 0.84, 0.70], 0.8)];
for (const [i, l] of LOCALES.entries()) {
  const ow = l.w - 1.3, Y = 6.0;
  caja([0.65, 0.5, l.h], [l.x - l.w / 2 + 0.325, Y + 0.25, l.h / 2], l.mat); caja([0.65, 0.5, l.h], [l.x + l.w / 2 - 0.325, Y + 0.25, l.h / 2], l.mat);
  caja([l.w, 0.5, l.h - 3.4], [l.x, Y + 0.25, 3.4 + (l.h - 3.4) / 2], l.mat); caja([ow, 0.5, 0.3], [l.x, Y + 0.25, 0.15], l.mat);
  caja([l.w + 0.3, 0.7, 0.22], [l.x, Y + 0.25, l.h + 0.1], ladrillo);
  caja([ow, 0.2, 3.1], [l.x, Y + 1.3, 1.85], FONDO_NICHO[i % 3]); caja([ow, 1.3, 0.06], [l.x, Y + 0.65, 0.31], tablas); caja([ow, 1.3, 0.06], [l.x, Y + 0.65, 3.38], madera);
  for (const s of [-1, 1]) caja([0.1, 1.3, 3.1], [l.x + s * ow / 2, Y + 0.65, 1.85], FONDO_NICHO[(i + 1) % 3]);
  caja([l.w - 0.7, 0.1, 0.85], [l.x, Y - 0.04, 4.0], crema); const tx = texto(l.nombre, l.grande ? 0.5 : 0.36, l.col); tx.position.set(l.x, Y - 0.11, 4.0);
  const rollo = cil(0.17, ow + 0.2, [l.x, Y - 0.12, 3.52], hierro, 16); rollo.rotation.y = Math.PI / 2;
  if (l.grande) for (const dx of [-2.4, 0, 2.4]) { caja([1.3, 0.1, 1.6], [l.x + dx, Y - 0.02, 5.7], vidrio); caja([1.5, 0.14, 0.12], [l.x + dx, Y - 0.05, 4.85], ladrillo);
    for (const dz of [-0.8, 0.8]) caja([1.5, 0.12, 0.08], [l.x + dx, Y - 0.06, 5.7 + dz], marco); caja([0.08, 0.12, 1.6], [l.x + dx, Y - 0.06, 5.7], marco); }
  // la persiana y su cartel
  l.pers = caja([ow + 0.12, 0.06, 3.1], [l.x, Y - 0.08, 1.85], persianaMat);
  for (let j = 0; j < 14; j++) caja([ow + 0.12, 0.02, 0.025], [0, -0.04, -1.55 + j * 0.22], hierro, [0, 0, 0], l.pers).scale.z = 1;
  l.cerrado = texto('CERRADO', 0.3, '#ffffff'); l.cerrado.position.set(l.x, Y - 0.16, 1.5);
  l.cartelFondo = caja([2.2, 0.03, 0.6], [l.x, Y - 0.13, 1.5], toon([0.75, 0.12, 0.10], 0.7));
}
const TIENDA = LOCALES[2], PANA = LOCALES[1];
// vidrieras: telas y maniquí en la tienda; panes y botellas en la panadería; barriles en el almacén
const TELAS = [[0.85, 0.20, 0.20], [0.20, 0.45, 0.80], [0.95, 0.80, 0.25], [0.30, 0.60, 0.35], [0.70, 0.40, 0.75]].map(x => toon(x, 0.7));
for (let i = 0; i < 6; i++) { const r = cil(0.16, 0.9, [TIENDA.x - 2.6 + i * 0.4, 6.9, 0.5 + (i % 2) * 0.3], TELAS[i % 5], 16); r.rotation.x = Math.PI / 2; r.rotation.z = 0.2; }
for (const dx of [1.4, 2.4]) { cil(0.05, 1.2, [TIENDA.x + dx, 6.9, 0.95], hierro, 8); const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.8, 16).rotateX(Math.PI / 2), TELAS[dx > 2 ? 1 : 4]); cu.position.set(TIENDA.x + dx, 6.9, 1.9); cu.castShadow = true; gCalle.add(cu); bola(crema, [TIENDA.x + dx, 6.9, 2.45], 0.16, gCalle); }
const panes = [];
for (const z of [1.1, 2.0]) { caja([3.6, 0.6, 0.06], [PANA.x, 6.8, z], madera); for (let i = 0; i < 6; i++) { const p = bola(toon([0.80, 0.52, 0.22], 0.7), [PANA.x - 1.5 + i * 0.6, 6.8, z + 0.13], 0.16, gCalle); p.scale.set(1.3, 0.8, 0.7); panes.push(p); } }
for (let i = 0; i < 5; i++) traer('Barrel_01', [LOCALES[3].x - 1.6 + i * 0.8, 6.9, 0.34], i, 0.75);
// cosas de la vereda
const botellas = [];
traer('wooden_crate_01', [PANA.x + 2.3, 4.0, 0.18], 0.2, 0.9);
for (let i = 0; i < 4; i++) botellas.push(cil(0.07, 0.34, [PANA.x + 2.05 + (i % 2) * 0.28, 3.85 + Math.floor(i / 2) * 0.26, 0.74], liso([0.85, 0.90, 0.92], 0.15), 12));
const pizarra = caja([0.9, 0.06, 1.1], [TIENDA.x + 3.4, 4.6, 0.9], liso([0.06, 0.09, 0.08], 0.8), [rad(-10), 0, 0]);
const pizTxt = [texto('VENTAS HOY', 0.11, '#ffffff'), texto('$ 0', 0.28, '#ffd23a')]; pizTxt[0].position.set(TIENDA.x + 3.4, 4.54, 1.22); pizTxt[1].position.set(TIENDA.x + 3.4, 4.54, 0.86);
for (const m of pizTxt) m.rotation.x = rad(-10);
const pagamos = texto('PAGAMOS EL AGUINALDO', 0.2, '#b5231d'); const pagamosFondo = caja([3.6, 0.04, 0.5], [TIENDA.x - 1.2, 5.8, 3.15], crema);
pagamos.position.set(TIENDA.x - 1.2, 5.76, 3.15);
traer('metal_trash_can', [-11.6, 3.6, 0.18], 0.3); traer('hand_truck', [10.2, 4.3, 0.18], 2.6); traer('wooden_bucket_01', [5.0, 4.9, 0.18], 0.3);
for (const x of [-10.3, 10.4]) arbol(x, 3.5, 5.0, HOJA, gCalle);
for (const x of [-16, 16]) arbol(x, 4.2, 5.5, HOJA, gCalle);
for (const x of [-3.0, 9.9]) { cil(0.07, 4.2, [x, 3.2, 2.1], hierro, 10); bola(liso([0.95, 0.9, 0.7], 0.3, [1, 0.85, 0.5], 0.4), [x, 3.2, 4.3], 0.22, gCalle); }
// edificios de atrás, para que el cielo no quede solo
for (let i = 0; i < 7; i++) { const x = -18 + i * 6, h = entre(9, 13); caja([5.6, 4, h], [x, 10.5, h / 2], [rev0, rev1, rev2][i % 3]); caja([5.9, 4.3, 0.3], [x, 10.5, h + 0.1], ladrillo);
  for (let j = 0; j < 3; j++) for (const dx of [-1.5, 0, 1.5]) caja([0.8, 0.1, 1.1], [x + dx, 8.45, 6.4 + j * 2.0], vidrio); }
const negro = plano([0.01, 0.01, 0.012]), pajaros = [];
for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.userData = { x: entre(-6, 6), y: entre(12, 20), z: entre(10, 14), f: entre(0, 9) }; gCalle.add(g); pajaros.push(g);
  for (const s of [-1, 1]) g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.07).translate(s * 0.18, 0, 0).rotateX(Math.PI / 2), negro)); }
// el sobre del sueldo (el mismo objeto se usa en la calle y en la tienda)
const sobre = new THREE.Group(); mundo.add(sobre);
caja([0.62, 0.03, 0.4], [0, 0, 0], papel, [0, 0, 0], sobre); caja([0.5, 0.025, 0.06], [0, 0.02, 0.24], verdeBillete, [0, 0, 0], sobre);
const sobreTxt = texto('SUELDO', 0.075, '#6b4a22', { padre: sobre }); sobreTxt.position.set(0, -0.03, -0.02);

// ============================== TIENDA: adentro ==============================
const gTienda = en(new THREE.Group()); mundo.add(gTienda);
caja([17, 14, 0.2], [TX, 0.5, -0.1], piso);
const pared = (x0, x1, z0, z1) => caja([x1 - x0, 0.5, z1 - z0], [TX + (x0 + x1) / 2, 7, (z0 + z1) / 2], muro);
pared(-8.5, 8.5, 0, 1.4); pared(-8.5, 8.5, 4.6, 6.0); for (const [x0, x1] of [[-8.5, -6.6], [-4.6, 4.6], [6.6, 8.5]]) pared(x0, x1, 1.4, 4.6);
for (const cx of [-5.6, 5.6]) { caja([0.09, 0.2, 3.2], [TX + cx, 7, 3.0], marco); caja([2.0, 0.2, 0.09], [TX + cx, 7, 3.0], marco); caja([2.3, 0.7, 0.12], [TX + cx, 6.9, 1.42], tablas); }
caja([0.5, 14, 6], [TX - 8.5, 0.5, 3], muro); caja([0.5, 14, 6], [TX + 8.5, 0.5, 3], muro); caja([17.5, 14, 0.3], [TX, 0.5, 6.1], tablas);
for (const y of [-3, 1, 5]) caja([17, 0.3, 0.4], [TX, y, 5.8], tablas);
// estantería con telas
caja([7.2, 0.7, 0.1], [TX, 6.5, 0.05], madera);
for (const z of [0.9, 1.7, 2.5, 3.3]) caja([7.2, 0.7, 0.07], [TX, 6.45, z], madera);
for (const s of [-1, 1]) caja([0.1, 0.7, 3.4], [TX + s * 3.6, 6.45, 1.7], madera);
for (const z of [0.9, 1.7, 2.5]) for (let i = 0; i < 9; i++) { const r = cil(0.2, 0.6, [TX - 3.1 + i * 0.78, 6.4, z + 0.21], TELAS[(i + Math.round(z * 3)) % 5], 16); r.rotation.x = Math.PI / 2; }
// mostrador y caja registradora
caja([6.4, 1.0, 1.0], [TX, 2.8, 0.5], madera); caja([6.6, 1.15, 0.08], [TX, 2.8, 1.04], tablas);
caja([0.6, 0.45, 0.4], [TX + 2.4, 2.8, 1.28], liso([0.55, 0.42, 0.18], 0.35)); caja([0.6, 0.12, 0.2], [TX + 2.4, 2.55, 1.55], liso([0.55, 0.42, 0.18], 0.35));
// calendario
caja([1.0, 0.05, 1.35], [TX - 4.0, 6.7, 2.6], papel); caja([1.0, 0.06, 0.3], [TX - 4.0, 6.68, 3.15], toon([0.75, 0.12, 0.10], 0.7));
const calMes = [texto('DIC', 0.16, '#ffffff'), texto('ENE', 0.16, '#ffffff')], calDia = [texto('31', 0.48, '#1e1428'), texto('7', 0.48, '#b5231d')];
for (const m of calMes) m.position.set(TX - 4.0, 6.62, 3.15); for (const m of calDia) m.position.set(TX - 4.0, 6.64, 2.45);
const hoja = caja([1.0, 0.02, 1.0], [TX - 4.0, 6.6, 2.45], papel); hoja.visible = false;
// el decreto pegado en la pared
caja([1.05, 0.05, 1.4], [TX + 4.05, 6.7, 2.6], papel);
const decTxt = [['DECRETO', 0.11, '#1e1428', 3.05], ['33.302', 0.17, '#b5231d', 2.75], ['1945', 0.1, '#1e1428', 2.45]].map(([t, h, col, z]) => { const m = texto(t, h, col); m.position.set(TX + 4.05, 6.63, z); return m; });
for (let i = 0; i < 4; i++) caja([0.7, 0.02, 0.025], [TX + 4.05, 6.64, 2.25 - i * 0.12], hierro);
const docavo = texto('1/12', 0.42, '#b5231d'); docavo.position.set(TX + 4.05, 6.55, 3.75);
// reloj de pared (gira en la ocupación)
cil(0.42, 0.06, [TX, 6.72, 4.05], papel, 32).rotation.x = Math.PI / 2; cil(0.46, 0.04, [TX, 6.74, 4.05], madera, 32).rotation.x = Math.PI / 2;
const agujas = [0.3, 0.2].map((l, i) => { const g = new THREE.Group(); g.position.set(TX, 6.66, 4.05); gTienda.add(g); caja([0.04, 0.02, l], [0, 0, l / 2], hierro, [0, 0, 0], g); return g; });
// la alcancía: un chanchito con ranura
const chancho = new THREE.Group(); gTienda.add(chancho); chancho.position.set(TX + 0.9, 2.6, 1.08);
const cuerpoCh = bola(rosa, [0, 0, 0.26], 1, chancho); cuerpoCh.scale.set(0.34, 0.26, 0.24);
const hocico = cil(0.09, 0.1, [0.36, 0, 0.27], rosa, 16, chancho); hocico.rotation.y = Math.PI / 2;
for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.12, 10).rotateX(Math.PI / 2), rosa); o.position.set(0.22, s * 0.11, 0.48); o.rotation.y = 0.3; chancho.add(o);
  for (const dx of [-0.18, 0.18]) cil(0.045, 0.12, [dx, s * 0.12, 0.06], rosa, 10, chancho); }
for (const s of [-1, 1]) bola(liso([0.02, 0.02, 0.02], 0.4), [0.3, s * 0.08 - 0.12, 0.36], 0.025, chancho).scale.y = 0.5;
caja([0.14, 0.03, 0.02], [0, -0.05, 0.5], hierro, [0, 0, 0], chancho);
const monedas = Array.from({ length: 12 }, () => { const m = cil(0.065, 0.016, [0, 0, 0], oro, 18, gTienda); m.rotation.x = Math.PI / 2; m.visible = false; return m; });
const pedazos = Array.from({ length: 10 }, () => ({ m: caja([0.12, 0.1, 0.08], [0, 0, 0], rosa), vx: entre(-1.4, 1.4), vy: entre(-1.0, 0.4), vz: entre(1.2, 2.6), w: entre(-8, 8) }));
const billetes = Array.from({ length: 14 }, () => ({ m: caja([0.18, 0.09, 0.006], [0, 0, 0], verdeBillete), vx: entre(-1.2, 1.2), vy: entre(-0.9, 0.3), vz: entre(1.5, 3.0), w: entre(-5, 5) }));
const docTxt = texto('1 de 12', 0.09, '#1e1428', { padre: gTienda });
traer('wooden_crate_01', [TX - 6.6, 3.0, 0], 0.5); traer('wooden_crate_01', [TX - 6.4, 3.0, 0.75], 1.1, 0.85); traer('Barrel_01', [TX + 6.6, 3.6, 0], 0.4);
traer('industrial_wall_lamp', [TX - 2.25, 6.72, 4.9], 0); traer('industrial_wall_lamp', [TX + 2.25, 6.72, 4.9], 0);

// ============================== BOLSA: la asamblea ==============================
const gBolsa = en(new THREE.Group()); mundo.add(gBolsa);
const marmol = toon([0.90, 0.87, 0.80], 0.78), marmolOsc = toon([0.70, 0.62, 0.55], 0.75), pano = toon([0.15, 0.40, 0.25], 0.7);
caja([24, 18, 0.2], [BX, 2, -0.1], toon([0.78, 0.72, 0.62], 0.8));
for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) caja([2, 2, 0.02], [BX - 11 + i * 2, -6 + j * 2, 0.01], toon([0.66, 0.58, 0.50], 0.8));
caja([24, 0.6, 9], [BX, 9, 4.5], marmol); caja([24, 0.8, 0.6], [BX, 8.6, 7.4], marmolOsc);
caja([0.6, 18, 9], [BX - 12, 2, 4.5], marmol); caja([0.6, 18, 9], [BX + 12, 2, 4.5], marmol); caja([24.5, 18, 0.4], [BX, 2, 9.1], marmolOsc);
const bolsaTxt = texto('BOLSA DE COMERCIO', 0.5, '#5a3a1a'); bolsaTxt.position.set(BX, 8.25, 7.4);
for (const x of [-9, -5.4, -1.8, 1.8, 5.4, 9]) { cil(0.42, 7.0, [BX + x, 8.0, 3.5], marmol, 24); caja([1.1, 1.1, 0.3], [BX + x, 8.0, 0.15], marmolOsc); caja([1.1, 1.1, 0.3], [BX + x, 8.0, 7.0], marmolOsc); }
for (const x of [-3.6, 3.6]) { caja([2.0, 0.1, 3.0], [BX + x, 8.65, 3.6], toon([0.55, 0.12, 0.12], 0.7)); }
caja([7.0, 1.4, 0.08], [BX, 3.4, 1.0], pano); for (const s of [-1, 1]) for (const dy of [-0.5, 0.5]) caja([0.1, 0.1, 1.0], [BX + s * 3.3, 3.4 + dy, 0.5], madera);
for (let i = 0; i < 5; i++) { caja([0.32, 0.02, 0.42], [BX - 2.6 + i * 1.3, 3.1, 1.05], papel, [0, 0, entre(-0.3, 0.3)]); }
const martillo = new THREE.Group(); gBolsa.add(martillo); caja([0.28, 0.12, 0.12], [0, 0, 0], madera, [0, 0, 0], martillo); caja([0.04, 0.04, 0.3], [0, 0, -0.18], madera, [0, 0, 0], martillo);
traer('industrial_wall_lamp', [BX - 7, 8.6, 5.2], 0); traer('industrial_wall_lamp', [BX + 7, 8.6, 5.2], 0);
const dosMil = texto('2.000', 0.9, '#b5231d'); dosMil.visible = false;

// ============================== FRIGORÍFICO, PUERTO Y TREN ==============================
const gFrigo = en(new THREE.Group()); mundo.add(gFrigo);
caja([44, 34, 0.2], [FX, 4, -0.1], asfalto);
caja([14, 7, 7], [FX - 4, 12, 3.5], ladrillo); caja([14.4, 7.4, 0.4], [FX - 4, 12, 7.1], ladrillo);
caja([8, 0.1, 1.0], [FX - 4, 8.44, 5.8], crema); const frigoTxt = texto('FRIGORÍFICO', 0.55, '#8a3a1d'); frigoTxt.position.set(FX - 4, 8.36, 5.8);
for (let i = 0; i < 5; i++) caja([1.0, 0.1, 1.4], [FX - 9.2 + i * 2.6, 8.45, 3.4], vidrio);
caja([3.0, 0.2, 3.0], [FX - 4, 8.45, 1.5], tablas);
cil(0.7, 13, [FX + 1.2, 13, 6.5], ladrillo, 20); cil(0.85, 0.5, [FX + 1.2, 13, 13.1], hierro, 20);
// agua y barco
caja([16, 18, 0.1], [FX + 12, 10, 0.02], liso([0.10, 0.28, 0.40], 0.2));
caja([14, 0.4, 0.5], [FX + 4.6, 10, 0.25], vereda);
caja([7, 2.4, 2.0], [FX + 9.5, 13, 1.2], toon([0.15, 0.17, 0.22], 0.7)); caja([7.1, 2.5, 0.4], [FX + 9.5, 13, 2.2], toon([0.65, 0.15, 0.12], 0.7)); caja([2.5, 1.8, 1.6], [FX + 10.5, 13, 3.2], crema);
cil(0.3, 2.0, [FX + 9.2, 13, 4.6], toon([0.85, 0.55, 0.12], 0.7), 14);
// grúa del puerto
const grua = new THREE.Group(); gFrigo.add(grua); grua.position.set(FX + 5.8, 9.2, 0);
for (const dx of [-1.2, 1.2]) for (const dy of [-1.2, 1.2]) caja([0.2, 0.2, 7.5], [dx, dy, 3.75], toon([0.90, 0.55, 0.10], 0.7), [0, 0, 0], grua);
caja([2.8, 2.8, 0.3], [0, 0, 7.6], toon([0.90, 0.55, 0.10], 0.7), [0, 0, 0], grua); caja([9, 0.35, 0.35], [2.6, 0, 7.9], toon([0.90, 0.55, 0.10], 0.7), [0, 0, 0], grua);
cable([FX + 5.8 + 6.5, 9.2, 7.8], [FX + 5.8 + 6.5, 9.2, 3.6], 0); caja([0.9, 0.9, 0.6], [6.5, 0, 3.3], toon([0.55, 0.35, 0.20], 0.7), [0, 0, 0], grua);
// vías y locomotora
for (const y of [2.2, 3.0]) caja([30, 0.08, 0.08], [FX - 4, y, 0.06], hierro);
for (let i = 0; i < 30; i++) caja([0.25, 1.4, 0.06], [FX - 18 + i, 2.6, 0.02], madera);
const loco = new THREE.Group(); gFrigo.add(loco); loco.position.set(FX - 9.5, 2.6, 0);
const negroLoco = toon([0.12, 0.12, 0.14], 0.65), rojoLoco = toon([0.70, 0.12, 0.10], 0.7);
{ const cal = cil(0.75, 4.0, [0.4, 0, 1.55], negroLoco, 24, loco); cal.rotation.y = Math.PI / 2; }
caja([1.8, 1.8, 2.4], [-2.4, 0, 1.9], negroLoco, [0, 0, 0], loco); caja([2.0, 2.0, 0.2], [-2.4, 0, 3.2], rojoLoco, [0, 0, 0], loco);
caja([1.0, 0.1, 0.8], [-2.4, -0.92, 2.2], vidrio, [0, 0, 0], loco); cil(0.22, 1.0, [1.8, 0, 2.7], negroLoco, 14, loco); caja([5.6, 1.7, 0.3], [-0.4, 0, 0.75], rojoLoco, [0, 0, 0], loco);
for (const dx of [-2.6, -1.2, 0.4, 1.8]) for (const s of [-1, 1]) { const r = cil(0.42, 0.12, [dx, s * 0.82, 0.45], rojoLoco, 20, loco); r.rotation.x = 0; r.rotation.set(Math.PI / 2, 0, 0); }
traer('Barrel_01', [FX - 1.5, 6.0, 0], 0.3); traer('Barrel_01', [FX - 0.7, 6.5, 0], 1.2); traer('old_military_crate', [FX + 2.5, 6.4, 0], 0.4); traer('hand_truck', [FX + 1.2, 5.2, 0], 2.0);
for (const [x, a] of [[FX - 14, 6], [FX - 17, 7]]) arbol(x, 11, a, HOJA, gFrigo);
en(null);

// ============================== personajes ==============================
const E = personaje({ ropa: 'descamisado', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato_marron' });
const O = personaje({ ropa: 'blusa_falda', sombrero: 'pelo_rodete_marron', manos: 'mano_clara', calzado: 'zapato_marron' });
const W3 = personaje({ ropa: 'blusa_falda_marron', sombrero: 'panuelo_azul', manos: 'mano_clara', calzado: 'zapato_marron' });
const W4 = personaje({ ropa: 'chaleco', sombrero: 'boina', extras: ['bigote'], manos: 'mano', calzado: 'bota' });
const D = personaje({ ropa: 'traje', sombrero: 'canotier', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' });
const PAT = [personaje({ ropa: 'traje', sombrero: 'galera', extras: ['barba_bigote_gris'], manos: 'mano_clara', calzado: 'zapato' }),
  personaje({ ropa: 'traje_marron', sombrero: 'bombin', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' }),
  personaje({ ropa: 'traje', sombrero: 'fedora_gris', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' }),
  personaje({ ropa: 'traje_marron', sombrero: 'galera', extras: ['bigote_blanco'], manos: 'mano_clara', calzado: 'zapato' }),
  personaje({ ropa: 'traje', sombrero: 'bombin', extras: ['barba_bigote_negra'], manos: 'mano_clara', calzado: 'zapato' })];
const F1 = personaje({ ropa: 'bata', sombrero: 'boina', manos: 'mano', calzado: 'bota' });
const F2 = personaje({ ropa: 'chaleco_marron', sombrero: 'boina', extras: ['barba_bigote_negra'], manos: 'mano', calzado: 'bota' });
const F3 = personaje({ ropa: 'descamisado', sombrero: 'gorra_gris', extras: ['bigote'], manos: 'mano', calzado: 'bota' });
const N = personaje({ ropa: 'chaleco_marron', sombrero: 'boina', manos: 'mano_clara', calzado: 'zapato_marron', escala: 0.5 });
const TODOS = [E, O, W3, W4, D, ...PAT, F1, F2, F3, N];

// ---------- cámara ----------
k.shots([
  // CALLE: gancho
  { t: 0, pos: [-2.8, -3.4, 2.1], look: [-1.6, 5.0, 2.05], des: 0.4 },
  { t: 1.5, pos: [-0.6, -3.0, 2.1], look: [0.3, 5.0, 2.05], glide: true, des: 0.4 },
  { t: cerrT - 0.15, pos: [0.4, -2.6, 2.15], look: [0.6, 5.0, 1.9], des: 0.4 },
  { t: pagarloT - 0.3, pos: [-1.0, 0.2, 2.1], look: [-1.0, 4.2, 1.85] },
  // TIENDA
  { t: c[1], pos: [TX - 1.6, 0.6, 1.9], look: [TX - 1.25, 2.6, 1.32], cut: true, foco: 2.0, des: 1.6 },
  { t: mesT - 0.25, pos: [TX - 1.3, 1.45, 1.6], look: [TX - 1.25, 2.6, 1.34], foco: 1.2, des: 2.0 },
  { t: c[2], pos: [TX + 0.1, -6.0, 2.2], look: [TX + 0.1, 3.0, 1.9], des: 0.35 },
  { t: festT - 0.2, pos: [TX - 1.8, -1.2, 2.1], look: [TX - 1.8, 1.6, 1.85] },
  { t: rieT - 0.25, pos: [TX + 2.0, -1.0, 2.1], look: [TX + 2.0, 1.8, 1.9] },
  { t: persT - 0.35, pos: [TX + 0.1, -4.6, 2.15], look: [TX + 0.1, 2.0, 1.9], des: 0.4 },
  { t: c[3], pos: [TX + 4.6, 3.4, 2.5], look: [TX + 4.05, 6.6, 2.7], foco: 3.3 },
  { t: docT - 0.25, pos: [TX + 3.6, 3.9, 3.0], look: [TX + 4.05, 6.6, 3.2], foco: 2.8 },
  { t: c[4], pos: [TX + 0.8, 1.15, 1.6], look: [TX + 0.9, 2.6, 1.3], foco: 1.5, des: 2.0 },
  { t: guardaT, pos: [TX + 0.55, 1.4, 1.55], look: [TX + 0.9, 2.6, 1.35], foco: 1.2, glide: true, des: 2.0 },
  { t: rompeT - 0.3, pos: [TX + 0.3, -4.0, 2.1], look: [TX + 0.3, 2.6, 1.4], des: 0.5 },
  // BOLSA
  { t: c[5], pos: [BX - 0.8, -5.8, 2.3], look: [BX, 4.0, 2.3], cut: true, des: 0.3 },
  { t: bolsaT - 0.2, pos: [BX + 0.6, -3.6, 2.2], look: [BX + 0.2, 4.0, 2.0], des: 0.35 },
  { t: noT - 0.2, pos: [BX - 1.8, 0.0, 2.1], look: [BX - 1.8, 4.2, 1.95], des: 0.5 },
  // TIENDA: plazos
  { t: c[6], pos: [TX - 3.2, 3.8, 2.4], look: [TX - 4.0, 6.7, 2.6], cut: true, foco: 3.0 },
  { t: nadieT - 0.2, pos: [TX - 1.8, -0.8, 2.1], look: [TX - 1.8, 2.0, 1.85] },
  { t: c[7], pos: [TX - 3.4, 4.6, 2.3], look: [TX - 4.0, 6.7, 2.5], foco: 2.2 },
  { t: tampT - 0.3, pos: [TX + 2.0, -0.6, 2.1], look: [TX + 2.0, 2.2, 1.9] },
  { t: c[8], pos: [TX - 0.3, -6.0, 2.3], look: [TX - 0.3, 3.0, 2.2], des: 0.35 },
  { t: entranT + 0.4, pos: [TX + 1.2, -5.2, 2.25], look: [TX + 0.6, 3.0, 2.2], glide: true, des: 0.35 },
  // FRIGORÍFICO
  { t: c[9], pos: [FX - 7.0, -8.0, 2.4], look: [FX - 4.0, 8.0, 3.4], cut: true, des: 0.3 },
  { t: puertoT - 0.2, pos: [FX + 4.0, -6.0, 2.4], look: [FX + 7.5, 9.0, 3.6], des: 0.3 },
  { t: trenT - 0.2, pos: [FX - 6.5, -2.0, 2.1], look: [FX - 9.5, 2.6, 1.8], des: 0.4 },
  // CALLE: el cierre
  { t: c[10], pos: [0.3, -7.2, 2.2], look: [0.2, 5.0, 2.2], cut: true, des: 0.35 },
  { t: tresT - 0.2, pos: [0.2, -4.9, 2.2], look: [0.2, 5.0, 2.4], des: 0.4 },
  { t: c[11], pos: [-2.95, -13.0, 2.6], look: [-2.95, 5.9, 2.6], des: 0.3 },
  { t: abajoT - 0.3, pos: [-2.95, -11.6, 2.5], look: [-2.95, 5.9, 2.6], des: 0.3 },
  { t: c[12], pos: [-6.0, -2.4, 2.15], look: [-6.6, 4.2, 1.6], des: 0.4 },
  { t: lecheT - 0.2, pos: [-4.3, 1.9, 1.4], look: [-4.6, 4.0, 0.85], foco: 2.2, des: 1.4 },
  { t: c[13], pos: [2.6, 1.0, 1.9], look: [2.8, 4.6, 1.2], des: 0.6 },
  { t: maqT - 0.2, pos: [3.4, 2.7, 1.55], look: [3.4, 4.6, 0.95], foco: 2.0, des: 1.4 },
  { t: c[14], pos: [-0.2, -5.4, 2.2], look: [0.0, 5.5, 2.2], des: 0.35 },
  { t: reclT - 0.3, pos: [-1.2, -1.6, 2.1], look: [-1.0, 3.6, 1.9], des: 0.45 },
  { t: c[15], pos: [-0.2, -4.4, 2.2], look: [-0.2, 5.0, 2.2], des: 0.4 },
  { t: aceptT - 0.2, pos: [0.0, -6.0, 2.4], look: [0.0, 5.9, 2.6], des: 0.35 },
  { t: c[16], pos: [-7.4, -1.6, 2.2], look: [-7.4, 5.9, 2.3], des: 0.4 },
  { t: leyT - 0.2, pos: [7.5, -1.4, 2.2], look: [7.5, 5.9, 2.3], des: 0.4 },
  { t: c[17], pos: [0.3, -4.4, 2.2], look: [0.1, 4.0, 1.95], des: 0.4 },
  { t: pagar17T - 0.3, pos: [-0.4, -2.8, 2.1], look: [-0.4, 3.8, 1.85], des: 0.45 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('¡UN MES DE SUELDO!', Math.max(2.5, c[1] + 0.1), c[2] - 0.05, 70);
grande('Enero de 1946', tresT - 0.1, c[11] + 1.6, 70);
grande('Ley 12.921 · 1946', leyT - 0.1, c[17] - 0.05, 66);
tag({ text: 'Dueño', en: () => D.punto(0, 1.95), off: [150, -150], from: duenoT - 0.05, to: persT - 0.4 });
tag({ text: '2.000 empresarios', en: [BX, 3.4, 3.4], off: [0, -330], from: empresT - 0.05, to: noT - 0.25 });
tag({ text: 'Puerto', en: [FX + 6.5, 9.2, 4.5], off: [-60, -300], from: puertoT, to: trenT - 0.3 });
tag({ text: 'Rosario', en: () => O.punto(0, 1.95), off: [-160, -170], from: rosT - 0.05, to: lecheT - 0.35 });
tag({ text: 'Vacías', en: [PANA.x + 2.2, 3.95, 0.95], off: [200, -200], from: lecheT, to: c[13] - 0.1 });

// ---------- sonidos ----------
const PERS_T = [cerrT - 0.05, cerrT + 0.15, cerrT + 0.32, cerrT + 0.47, cerrT + 0.6];
PERS_T.forEach((t, i) => sfx(t + 0.25, i === 2 ? 'clang' : 'thud', i === 2 ? 0.55 : 0.35));
sfx(mesT, 'tap', 0.4); sfx(festT, 'pop', 0.3); sfx(persT + 0.1, 'thud', 0.4);
sfx(docT, 'tap', 0.45);
for (let i = 0; i < 6; i++) sfx(guardaT - 0.3 + i * 0.22, 'tap', 0.25);
sfx(rompeT - 0.02, 'riser_to', 0.4); sfx(rompeT, 'clang', 0.5);
sfx(noT, 'thud', 0.6);
sfx(semT, 'whoosh', 0.3); sfx(tampT - 0.02, 'riser_to', 0.5); sfx(tampT, 'boom', 0.6);
sfx(entranT, 'step', 0.3);
sfx(tresT - 0.05, 'clang', 0.5); sfx(tresT + 0.3, 'clang', 0.45);
sfx(subenT, 'roll', 0.45);
sfx(aceptT - 0.02, 'riser_to', 0.55); sfx(aceptT, 'boom', 0.55);
sfx(cedenT, 'roll', 0.35); sfx(subioT, 'roll', 0.4); sfx(pagar17T + 0.1, 'pop', 0.4);
k.destello(aceptT, 0.35, '#fff3c4', 0.35);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
const persiana = (l, cierre) => { const kc = clamp01(cierre); l.pers.scale.z = Math.max(kc, 0.02); l.pers.position.z = 3.4 - 1.55 * Math.max(kc, 0.02); l.pers.visible = kc > 0.03;
  const verC = kc > 0.97 && !(l === PANA && T >= c[12] && T < c[13]); l.cerrado.visible = l.cartelFondo.visible = verC; };
const cae = (t, t0, d = 0.35) => { const u = lin(t, t0, t0 + d); return u * u * (1 + 0.08 * Math.sin(u * 20) * (1 - u)); };      // baja con un golpe
const sube = (t, t0, d = 0.8) => 1 - prog(t, t0, t0 + d);
const ponerSobre = (on, P, br, dx = 0.08) => { sobre.visible = on; if (!on) return; const h = manoMundo(P, br); sobre.position.set(h.x + dx, h.y - 0.06, h.z + 0.18); sobre.rotation.set(0, 0, 0); sobre.scale.setScalar(0.7); };
const conBr = (p, br) => br ? { ...p, brazos: br } : p;
const SOSTIENE = mezclar(POSES.quieto, POSES.saludo, 0.55);

let T = 0;
function calle(t, on) {
  T = t; gCalle.visible = on; if (!on) return;
  mecer(t);
  pajaros.forEach(g => { const d = g.userData, u = (t * 1.1 + d.f) % 14; g.position.set(d.x - 7 + u, d.y, d.z + 0.2 * Math.sin(t * 1.7 + d.f)); const f = 0.5 * Math.sin(t * 11 + d.f); g.children[0].rotation.y = f; g.children[1].rotation.y = -f; });
  const gancho = t < c[1];
  // persianas
  LOCALES.forEach((l, i) => {
    let kc;
    if (gancho) kc = cae(t, PERS_T[[3, 1, 2, 0, 4][i]]);
    else if (t < c[14]) kc = t < c[10] ? 0 : l === TIENDA ? cae(t, tresT - 0.05) : cae(t, tresT + 0.05 + i * 0.12);
    else if (l === TIENDA) kc = t < c[17] ? sube(t, subenT - 0.1) : 0;
    else kc = sube(t, cedenT - 0.2 + [0, 0.25, 0, 2.1, 2.4][i]);
    if (t >= c[10] && t < c[11] && l !== TIENDA) kc = Math.max(kc, cae(t, cerradoT - 0.3 + i * 0.1));
    persiana(l, kc);
  });
  panes.forEach(p => { p.visible = !(t >= c[12] && t < c[14]); });
  botellas.forEach(b => { b.visible = t >= c[12] && t < c[14]; });
  const piz = t >= c[13] && t < c[15]; pizarra.visible = piz; pizTxt.forEach(m => { m.visible = piz; });
  const kp = t >= c[15] ? popIn(t, aceptT - 0.1, END + 9, 0.3) : 0; pagamos.visible = pagamosFondo.visible = kp > 0.01;
  pagamos.scale.setScalar(Math.max(kp, 0.01)); pagamosFondo.scale.setScalar(Math.max(kp, 0.01));
  [W3, W4, F1, F2, F3, ...PAT.slice(1)].forEach(p => p.posar(oculto));

  if (gancho) {
    // el empleado camina con su sobre... y le bajan la persiana en la cara
    const susto = t > cerrT + 0.2;
    const br = susto ? ARRIBA : SOSTIENE;
    E.posar(vivo(susto ? { x: -1.0, y: 3.4, cara: 'sorpresa', brazos: br, aplastar: settle(t, cerrT + 0.2, 0.2), alto: hop(t, cerrT + 0.22, 0.25, 0.4) }
      : { ...camina(t, -0.8, cerrT, -3.1, -1.0, 3.4), brazos: br, cara: 'feliz' }, t, 0));
    ponerSobre(!susto, E, br);
    const tira = prog(t, PERS_T[2] - 0.35, PERS_T[2] + 0.3);
    D.posar(vivo({ x: 1.7, y: 5.2, cara: t > patT - 0.2 ? 'canchero' : 'normal', brazos: mezclar(ARRIBA, POSES.quieto, tira), alto: hop(t, PERS_T[2] + 0.25, 0.1) }, t, 1));
    O.posar(vivo(conBr({ ...camina(t, -0.5, cerrT + 0.4, 4.6, 3.2, 3.6), cara: susto ? 'sorpresa' : 'sonrisa' }, susto ? TAPA : null), t, 2));
    PAT[0].posar(oculto); N.posar(oculto);
    return;
  }
  sobre.visible = false;
  if (t < c[12]) {          // el cierre: los patrones bajan las persianas
    D.posar(vivo({ x: 1.2, y: 5.1, cara: t > tresT ? 'canchero' : 'serio', brazos: t < tresT + 0.2 ? mezclar(ARRIBA, POSES.quieto, prog(t, tresT - 0.3, tresT + 0.2)) : 'jarras' }, t, 1));
    PAT[0].posar(vivo({ x: -1.4, y: 5.0, cara: 'canchero', brazos: t < tresT + 0.3 ? mezclar(ARRIBA, POSES.quieto, prog(t, tresT - 0.2, tresT + 0.3)) : 'jarras' }, t, 3));
    E.posar(vivo({ x: -2.5, y: 3.3, cara: 'enojado', brazos: 'jarras' }, t, 0)); O.posar(vivo({ x: 2.6, y: 3.3, cara: 'triste', brazos: 'quieto' }, t, 2)); N.posar(oculto);
    if (t >= c[11]) { E.posar(vivo({ x: -8.0, y: 3.3, cara: 'serio', brazos: 'jarras' }, t, 0)); O.posar(vivo({ x: 7.9, y: 3.5, cara: 'triste', brazos: 'quieto' }, t, 2)); D.posar(vivo({ x: 1.6, y: 5.1, cara: 'canchero', brazos: 'jarras' }, t, 1)); PAT[0].posar(oculto); }
    return;
  }
  if (t < c[13]) {          // Rosario: falta el pan, la leche y el hielo
    O.posar(vivo({ x: -7.6, y: 4.6, cara: 'triste', brazos: mezclar(POSES.quieto, ENCOGE, prog(t, panT - 0.2, panT + 0.2)) }, t, 2));
    N.posar(vivo({ x: -6.7, y: 4.4, cara: 'triste', brazos: 'quieto', escala: 0.5 }, t, 5));
    E.posar(vivo({ x: -2.6, y: 4.9, cara: 'serio', brazos: 'jarras' }, t, 0)); D.posar(oculto); PAT[0].posar(oculto);
    return;
  }
  N.posar(oculto); PAT[0].posar(oculto);
  if (t < c[14]) {          // la persiana cerrada no vende nada
    D.posar(vivo({ x: 2.0, y: 4.4, cara: t > maqT ? 'triste' : 'neutro', brazos: mezclar(POSES.quieto, ENCOGE, prog(t, vendeT - 0.3, vendeT)), alto: hop(t, vendeT - 0.1, 0.08) }, t, 1));
    E.posar(oculto); O.posar(oculto);
    return;
  }
  if (t < c[15]) {          // las persianas suben y los empleados siguen ahí
    E.posar(vivo({ x: -1.1, y: 3.6, cara: 'enojado', brazos: t > reclT - 0.2 ? POSES.senala : 'jarras', alto: hop(t, reclT - 0.1, 0.1) }, t, 0));
    O.posar(vivo({ x: -2.4, y: 3.9, cara: 'serio', brazos: 'jarras' }, t, 2));
    W3.posar(vivo({ x: -3.6, y: 4.2, cara: 'serio', brazos: 'jarras' }, t, 4)); W4.posar(vivo({ x: 0.4, y: 4.6, cara: 'serio', brazos: 'jarras' }, t, 6));
    D.posar(vivo({ x: 2.3, y: 4.9, cara: t > subenT + 0.4 ? 'sorpresa' : 'neutro', brazos: 'quieto' }, t, 1));
    return;
  }
  // aceptan, ceden los demás, y el dueño paga
  const paga = t >= c[17], entrega = paga ? prog(t, subioT, pagar17T - 0.1) : 0;
  const brD = paga ? mezclar(POSES.quieto, POSES.senala, entrega) : t > aceptT ? 'saludo' : 'quieto';
  D.posar(vivo({ x: paga ? 0.9 : 1.9, y: paga ? 3.7 : 4.6, cara: paga ? 'sonrisa' : t > aceptT ? 'neutro' : 'serio', brazos: brD }, t, 1));
  const cobra = paga && t > pagar17T + 0.05;
  E.posar(vivo({ x: paga ? -0.7 : -0.6, y: paga ? 3.5 : 3.6, cara: cobra ? 'feliz' : t > aceptT ? 'sorpresa' : 'serio', brazos: cobra ? ARRIBA : 'jarras', alto: hop(t, pagar17T + 0.05, 0.3, 0.45) }, t, 0));
  O.posar(vivo({ x: paga ? -1.9 : -1.6, y: 3.9, cara: cobra || (t > aceptT && !paga) ? 'feliz' : 'serio', brazos: cobra ? ARRIBA : 'jarras', alto: hop(t, pagar17T + 0.12, 0.25, 0.45) }, t, 2));
  if (!paga) { W3.posar(vivo({ x: -2.6, y: 4.3, cara: t > aceptT ? 'feliz' : 'serio', brazos: t > aceptT ? ARRIBA : 'jarras', alto: hop(t, aceptT + 0.05, 0.2) }, t, 4)); W4.posar(oculto); }
  if (paga) { if (cobra) ponerSobre(t < END + 1, E, ARRIBA, -0.05); else ponerSobre(true, D, brD); }
}

function tienda(t, on) {
  gTienda.visible = on;
  monedas.forEach(m => { m.visible = false; }); if (!on) { pedazos.forEach(p => { p.m.visible = false; }); billetes.forEach(b => { b.m.visible = false; }); return; }
  if (t < c[1] || t >= c[9]) return;
  // calendario: 31 DIC -> 7 ENE
  const ene = t > semT + 0.1; calMes[0].visible = calDia[0].visible = !ene; calMes[1].visible = calDia[1].visible = ene;
  const u = lin(t, semT - 0.2, semT + 0.15); hoja.visible = u > 0 && u < 1; if (hoja.visible) { hoja.position.set(TX - 4.0 - 1.4 * u, 6.6 - 0.15 * u, 2.45 + 0.3 * u - 1.4 * u * u); hoja.rotation.set(0, u * 1.5, u * 0.6); }
  const kd = t >= c[3] && t < c[4] ? popIn(t, docT - 0.05, c[4], 0.3) : 0; docavo.visible = kd > 0.01; docavo.scale.setScalar(Math.max(kd, 0.01));
  agujas[0].rotation.y = t < c[8] ? t * 0.3 : t * 0.3 + (t - c[8]) * 9; agujas[1].rotation.y = t < c[8] ? t * 0.03 : t * 0.03 + (t - c[8]) * 0.75;
  // la alcancía: entran las monedas de a una y se rompe
  const roto = t > rompeT, alc = t >= c[4] - 0.1 && t < c[5];
  chancho.visible = alc && !roto || (t >= c[1] && t < c[4] - 0.1);
  const cuantas = alc ? Math.floor(clamp01((t - guardaT + 0.3) / (dicT - guardaT + 0.1)) * 12) : 0;
  monedas.forEach((m, i) => { const t0 = guardaT - 0.3 + i * (dicT - guardaT + 0.1) / 12, uu = lin(t, t0, t0 + 0.22); m.visible = alc && !roto && uu > 0 && uu < 1;
    if (m.visible) m.position.set(TX + 0.9, 2.55, 2.1 - 0.5 * uu * uu); m.rotation.z = t * 6; });
  docTxt.visible = false; if (docTxt.visible) docTxt.position.set(TX + 0.9, 2.2, 1.95);
  pedazos.forEach(p => { const dt = t - rompeT; p.m.visible = alc && roto; if (!p.m.visible) return; const z = Math.max(1.12, 1.35 + p.vz * dt - 4.9 * dt * dt);
    p.m.position.set(TX + 0.9 + p.vx * Math.min(dt, 0.6), 2.6 + p.vy * Math.min(dt, 0.6), z); p.m.rotation.set(p.w * dt, p.w * 0.6 * dt, 0); });
  billetes.forEach(b => { const dt = t - rompeT; b.m.visible = alc && roto; if (!b.m.visible) return; const z = Math.max(1.09, 1.4 + b.vz * dt - 3.0 * dt * dt);
    b.m.position.set(TX + 0.9 + b.vx * Math.min(dt, 0.8), 2.5 + b.vy * Math.min(dt, 0.8), z); b.m.rotation.set(b.w * dt, 0, b.w * dt * 0.5); });

  [F1, F2, F3, N, ...PAT].forEach(p => p.posar(oculto));
  const ocupa = t >= c[8];
  // el sobre en el mostrador (c1) y en la mano de la empleada
  if (t < c[2]) { sobre.visible = true; sobre.position.set(TX - 1.25, 2.4, 1.32); sobre.rotation.set(0, 0, 0); sobre.scale.setScalar(1 + 0.04 * Math.sin(t * 4)); }
  else if (t < c[3]) { const brE = t > festT - 0.1 ? ARRIBA : SOSTIENE; ponerSobre(true, E, brE); }
  else sobre.visible = false;
  // empleado
  const brE = t < c[2] ? 'quieto' : t < c[3] ? (t > festT - 0.1 ? ARRIBA : SOSTIENE) : t < c[4] ? mezclar(POSES.quieto, POSES.senala, prog(t, decrT - 0.2, decrT + 0.1)) : t < c[6] ? 'quieto' : t < c[8] ? (t > nadieT ? ENCOGE : 'quieto') : 'jarras';
  const caraE = t < c[2] ? 'sorpresa' : t < c[3] ? (t > persT ? 'sorpresa' : 'feliz') : t < c[4] ? 'sonrisa' : t < c[5] ? (roto ? 'feliz' : 'sonrisa') : t < c[8] ? (t > nadieT ? 'triste' : 'neutro') : 'serio';
  E.posar(vivo(ocupa ? conBr({ ...camina(t, c[8], entranT + 0.3, TX - 6.5, TX - 2.6, 1.2), cara: 'serio' }, t > entranT + 0.3 ? 'jarras' : null)
    : { x: TX - 1.8, y: 1.2, cara: caraE, brazos: brE, alto: hop(t, festT - 0.05, 0.3, 0.45) + hop(t, rompeT + 0.05, 0.18) }, t, 0));
  if (t >= c[1] && t < c[2]) E.posar(vivo({ x: TX - 3.6, y: 1.4, cara: t > mesT ? 'sorpresa' : 'normal', brazos: 'quieto', alto: hop(t, mesT, 0.15) }, t, 0));
  // empleada: detrás del mostrador
  O.posar(vivo(ocupa ? conBr({ ...camina(t, c[8] + 0.2, entranT + 0.5, TX - 7.2, TX - 1.2, 1.5), cara: 'serio' }, t > entranT + 0.5 ? 'jarras' : null)
    : { x: t < c[2] ? TX + 0.5 : TX - 0.6, y: 3.5, cara: t < c[3] ? 'sonrisa' : t < c[5] ? (roto ? 'feliz' : 'sonrisa') : t > nadieT ? 'triste' : 'normal', brazos: roto && t < c[5] ? ARRIBA : 'quieto', alto: hop(t, rompeT + 0.1, 0.2) }, t, 2));
  if (ocupa) { W3.posar(vivo(conBr({ ...camina(t, c[8] + 0.4, entranT + 0.7, TX - 7.8, TX + 0.2, 1.3), cara: 'canchero' }, t > entranT + 0.7 ? 'jarras' : null), t, 4));
    W4.posar(vivo(conBr({ ...camina(t, c[8] + 0.6, entranT + 0.9, TX - 8.0, TX + 1.6, 1.6), cara: 'serio' }, t > entranT + 0.9 ? 'jarras' : null), t, 6)); }
  else { W3.posar(oculto); W4.posar(oculto); }
  // el dueño: se ríe en c2, niega en c7, mira la ocupación
  const rie = t > rieT - 0.1 && t < c[3];
  const caraD = rie ? 'feliz' : t < c[2] ? 'canchero' : t < c[6] ? 'canchero' : t < c[8] ? 'canchero' : t > vanT ? 'sorpresa' : 'serio';
  const brD = rie ? (t > persT - 0.1 ? mezclar(POSES.quieto, ARRIBA, 0.7 * prog(t, persT - 0.1, persT + 0.2) * (1 - prog(t, persT + 0.3, persT + 0.6))) : habla(t, 1)) : t >= c[7] && t < c[8] ? ENCOGE : 'jarras';
  D.posar(vivo({ x: TX + 2.0, y: 1.7, cara: caraD, brazos: brD, alto: rie ? 0.06 * Math.abs(Math.sin(t * 13)) : hop(t, vanT, 0.15), ladeo: rie ? 6 * Math.sin(t * 13) : t >= c[7] && t < c[8] ? 12 * Math.sin(t * 7) : 0, inclina: rie ? -4 : 0 }, rie ? t * 0.3 : t, 1));
}

function bolsa(t, on) {
  gBolsa.visible = on; if (!on) return;
  const no = t > noT - 0.1, golpe = noT + 0.02;
  const pos = [[BX - 2.6, 4.1], [BX - 1.0, 4.3], [BX + 1.0, 4.3], [BX + 2.6, 4.1], [BX - 1.8, 5.9], [BX + 1.8, 5.9]];
  const P6 = [D, ...PAT];
  P6.forEach((p, i) => { const [x, y] = pos[i];
    const votan = t > empresT && t < noT - 0.1, br = no ? (i === 1 ? mezclar(POSES.saludo, POSES.quieto, prog(t, golpe, golpe + 0.2)) : 'jarras') : votan ? (i % 2 ? 'saludo' : habla(t, i)) : 'quieto';
    p.posar(vivo({ x, y, cara: no ? (i % 3 === 0 ? 'enojado' : 'canchero') : i % 2 ? 'serio' : 'normal', brazos: br, alto: hop(t, golpe + i * 0.04, 0.12) }, t, i * 1.3)); });
  martillo.position.set(BX - 1.0 + 0.5, 3.1, 1.15 + 0.35 * (1 - prog(t, noT - 0.25, golpe))); martillo.rotation.y = -0.5 * prog(t, noT - 0.25, golpe);
  [E, O, W3, W4, F1, F2, F3, N].forEach(p => p.posar(oculto)); sobre.visible = false;
}

function frigo(t, on) {
  gFrigo.visible = on; if (!on) return;
  [E, O, W3, W4, D, N, ...PAT].forEach(p => p.posar(oculto)); sobre.visible = false;
  F1.posar(vivo({ x: FX - 5.0, y: 6.2, cara: 'serio', brazos: t > frigT ? 'jarras' : 'quieto', alto: hop(t, frigT, 0.1) }, t, 1));
  F2.posar(vivo({ x: FX - 3.0, y: 6.6, cara: 'canchero', brazos: 'jarras' }, t, 3));
  F3.posar(vivo({ x: t < trenT - 0.3 ? FX + 5.6 : FX - 9.2, y: t < trenT - 0.3 ? 7.4 : 0.8, cara: 'serio', brazos: 'jarras', alto: hop(t, trenT, 0.1) }, t, 5));
}

k.run(t => {
  const x = camera.position.x;
  const enC = Math.abs(x) < 30, enT = Math.abs(x - TX) < 30, enB = Math.abs(x - BX) < 30, enF = Math.abs(x - FX) < 30;
  if (!enC && !enT && !enB && !enF) TODOS.forEach(p => p.posar(oculto));
  calle(t, enC); tienda(t, enT); bolsa(t, enB); frigo(t, enF);
});
