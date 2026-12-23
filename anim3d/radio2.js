// "Le enseñaron a afinar el pincel con los LABIOS… y eso la mataba" (historia, @lavozdelaburo, lote lvdl-1b, rehecho de 'radio').
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Época 1917-1928: nada moderno (sin autos, sin plástico, sin aires, sin semáforos).
// Decorados, lado a lado en x:
//   TALLER (0): las pintoras de esferas de reloj, mesa larga, frascos de pintura con radio, pinceles. Se apaga la luz y brilla.
//   LABORATORIO (60): el químico detrás de la pantalla de plomo, con pinzas largas.
//   COCINA (-60): la analogía de la olla (guantes contra mano).
//   CASA (120): años después, la mano en la mandíbula.
//   OFICINA (180): el gerente con el papel "infección de afuera".
//   CALLE (240): puertas de abogados que no abren; la última sí.
//   TRIBUNAL (300): las cinco, el dibujo del hueso, el reloj que corre, la firma.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, relleno, popIn, hop, settle, vivo, camina, habla, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';
import { kitCiudad } from '/lib/look2d_ciudad.js';

const k = await montar('radio2');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, texto, personaje, en } = L;
const azar = rng(17), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LX = 60, CX = -60, HX = 120, OX = 180, SX = 240, TX = 300;

// ---------- tiempos ----------
const labiosT = at('labios'), gestoT = at('gesto'), matandoT = at('matando');
const brillaT = at('brilla', c[1]), oscT = at('oscuridad', c[1]), radioT = at('radio', c[1]);
const rieT = at('rie', c[2]), segT = at('seguro', c[2]), dientesT = at('dientes', c[2]);
const unaT = at('una', c[3]);
const labT = at('laboratorio', c[4]), pinzasT = at('pinzas', c[4]), plomoT = at('plomo', c[4]);
const guantesT = at('guantes', c[5]), manoT = at('mano', c[5] + 1);
const dientes7T = at('dientes', c[6]), mandT = at('mandibula', c[6]);
const infT = at('infeccion', c[7]);
const demT = at('demandarla', c[8]), dosT = at('dos', c[8]), abogT = at('abogado', c[8]), animeT = at('anime', c[8]);
const enfT = at('enferma', c[9]), cincoT = at('cinco', c[9]);
const tragT = at('tragaban', c[10]), huesosT = at('huesos', c[10]);
const postT = at('postergar', c[11]), tiempoT = at('tiempo', c[11]);
const veintT = at('veintiocho', c[12]), arregloT = at('arreglo', c[12]), dolT = at('dolares', c[12]), pensT = at('pension', c[12]);
const leyT = at('ley', c[13]);
const relojT = at('reloj', c[14]), ensT = at('enseñaron', c[14] + 0.8);
const OSC0 = brillaT - 0.15, OSC1 = c[2] - 0.15;              // la luz del taller se apaga mientras "brilla en la oscuridad"

// ---------- materiales ----------
const [tablas, ladrillo, revoque, adoquin, vereda, tablasOsc] = await Promise.all([
  L.pbr('brown_planks_05', 0.8), L.pbr('brick_wall_001', 0.6, [1.15, 1.0, 0.9]), L.pbr('beige_wall_001', 0.5),
  L.pbr('cobblestone_01', 1.0), L.pbr('asphalt_02', 0.5, [1.05, 1.0, 0.95]), L.pbr('brown_planks_05', 0.6, [0.75, 0.6, 0.5])]);
const pintada = cl => { const m = revoque.clone(); m.color.setRGB(...cl); return m; };
const madera = liso([0.35, 0.20, 0.10], 0.6), maderaC = liso([0.62, 0.42, 0.24], 0.6), marco = liso([0.12, 0.11, 0.11], 0.5);
const metal = liso([0.6, 0.62, 0.65], 0.3), hierro = liso([0.06, 0.06, 0.07], 0.45), techoM = liso([0.82, 0.80, 0.76], 0.9);
const papel = plano([0.96, 0.95, 0.90]), blancoT = toon([0.95, 0.94, 0.90], 0.8), dorado = toon([0.85, 0.66, 0.25], 0.7);
const vidrioT = liso([0.05, 0.07, 0.10], 0.08, [0.55, 0.70, 0.90], 0.35);
// la pintura con radio: verde que brilla (sin luz propia de día; de noche pasa de 1 y sangra con el bloom)
const VERDE = [0.62, 1.0, 0.42], glow = [];
const brilla = (base = VERDE) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(...base) }); m.userData.base = base; glow.push(m); return m; };
const pintura = brilla();
await L.cargarPiezas();
const R = await relleno(L, ['casa', 'oficina', 'taller', 'negocio', 'calle'], 9);
const I = kitInterior(L, R), K = I.K, CI = kitCiudad(L, null, 5);
const { bolaTex, figura, ver, manoMundo } = efectos(L);
const rotulo = (txt, alto, color, x, y, z, ancho, familia = 'cartel') => { const t = texto(txt, alto, color, { ancho, familia }); t.position.set(x, y, z); return t; };
const ventanaY = (x, y, z, w, h, vid = I.vidrio) => { caja([w + 0.16, 0.12, h + 0.16], [x, y, z], marco); caja([w, 0.06, h], [x, y - 0.04, z], vid);
  caja([0.05, 0.08, h], [x, y - 0.06, z], marco); caja([w, 0.08, 0.05], [x, y - 0.06, z], marco); caja([w + 0.3, 0.3, 0.08], [x, y - 0.12, z - h / 2 - 0.1], marco); };
const luces = (g, x, y, z, i, F) => [[y, i], [F - 1.6, i * 1.8]].map(([yy, kk]) => { const l = new THREE.PointLight(0xffe4bd, kk, 0, 2); l.position.set(x, yy, z - 0.3); g.add(l); return [l, kk]; });
const lampara = (g, x, y, z) => { R.techo('hanging_industrial_lamp', [x, y, z]); const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), liso([1, 0.9, 0.7], 0.4, [1, 0.85, 0.6], 2)); b.position.set(x, y, z - 0.3); g.add(b); };
/** Esfera de reloj parada mirando a cámara, con los números pintados (brillan). */
function esfera(x, y, z, r, padre, numeros = true) {
  const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g);
  const d = cil(r, 0.02, [0, 0, 0], blancoT, 28, g); d.rotation.x = Math.PI / 2;
  const aro = cil(r * 1.08, 0.015, [0, 0.008, 0], dorado, 28, g); aro.rotation.x = Math.PI / 2;
  if (numeros) [['12', 0, 0.7], ['3', 0.7, 0], ['6', 0, -0.7], ['9', -0.7, 0]].forEach(([n, a, b]) => { const t = texto(n, r * 0.24, '#ffffff', { padre: g }); t.material = pintura; t.position.set(a * r, -0.02, b * r); });
  for (let i = 0; i < 12; i++) if (i % 3) { const a = i * Math.PI / 6; caja([r * 0.05, 0.01, r * 0.12], [Math.sin(a) * r * 0.72, -0.015, Math.cos(a) * r * 0.72], pintura, [0, a, 0], g); }
  return g;
}
/** Frasco de pintura con radio sobre la mesa. */
function frasco(x, y, z, padre) { const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g);
  cil(0.075, 0.13, [0, 0, 0.065], liso([0.75, 0.85, 0.8], 0.1), 18, g); cil(0.068, 0.09, [0, 0, 0.05], pintura, 18, g); return g; }

// ============================== TALLER ==============================
const gTaller = en(new THREE.Group()); mundo.add(gTaller);
const FT = 5.5, dimToon = [blancoT, dorado].map(m => [m, m.uniforms.uColor.value.clone()]), dimBasic = [];
caja([8.4, 9, 0.2], [0, 1, -0.1], tablas); I.cuarto(0, 8, FT, 3.9, ladrillo, techoM);
for (const x of [-2.7, 2.7]) ventanaY(x, FT - 0.01, 2.1, 1.3, 1.7, vidrioT);
caja([2.6, 0.06, 0.55], [-0.3, FT - 0.04, 3.35], madera);
dimBasic.push(rotulo('U.S. RADIUM CORP.', 0.2, '#f3e2b8', -0.3, FT - 0.08, 3.35, 2.2).material);
I.contra('drawer_cabinet', -1.7, FT); R.poner('wall_clock', [0.9, FT - 0.05, 2.55], 0, { centro: true });
I.estante(-2.2, FT - 0.2, 2.95, 1.2, 'frascos', [[0.7, 0.75, 0.7], [0.55, 0.6, 0.55], [0.8, 0.8, 0.75]]);
for (const x of [-3.2, 3.3]) R.poner('wooden_crate_01', [x, 4.9, 0], entre(0, 1));
R.poner('Barrel_01', [-3.4, 3.6, 0], 0.4); R.poner('cardboard_box_01', [3.4, 3.9, 0], 0.2);
lampara(gTaller, -1.9, 2.7, 3.4); lampara(gTaller, 1.9, 2.7, 3.4);
const lucesT = luces(gTaller, 0, 1.2, 3.3, 16, FT);
const htab = I.mesa(0, 2.55, 4.4, 0.7, 0.76, maderaC); I.mesa(0, 4.5, 5.0, 0.7, 0.76, maderaC);
// bandejas con esferas acostadas (de fondo) y esferas paradas en cada puesto
for (const [x, y] of [[-1.9, 2.45], [0.35, 2.3], [2.2, 2.45], [-1.6, 4.35], [1.6, 4.35]]) {
  caja([0.55, 0.35, 0.03], [x, y, htab + 0.015], madera);
  for (let i = 0; i < 6; i++) { const px = x - 0.18 + (i % 3) * 0.18, py = y - 0.08 + Math.floor(i / 3) * 0.16;
    cil(0.065, 0.012, [px, py, htab + 0.036], blancoT, 16); cil(0.03, 0.004, [px, py, htab + 0.044], pintura, 12); }
}
const OP = [-0.6, 3.05], CP = [1.05, 3.05], B1P = [0.2, 5.0], B2P = [2.7, 5.0];        // dónde está cada pintora
const PUESTO = p => ({ esf: esfera(p[0] + 0.3, p[1] - 0.2, htab + 0.15, 0.15, gTaller), fra: frasco(p[0] + 0.62, p[1] - 0.13, htab, gTaller) });
const puestos = [OP, CP, B1P, B2P].map(PUESTO);
for (const p of puestos) { cil(0.01, 0.15, [p.esf.position.x, p.esf.position.y + 0.03, htab + 0.075], madera, 6); }      // atril de la esfera
R.suelo([-3.8, -2.5, 3.8, FT - 0.1], { hojas: 0, papeles: 0.03, piedras: 0 });

// ============================== LABORATORIO ==============================
const gLab = en(new THREE.Group()); mundo.add(gLab);
const FL = 5.5;
I.baldosas(LX, 7.4, -3, FL, 0.45, [0.92, 0.92, 0.9], [0.25, 0.27, 0.3]); I.cuarto(LX, 7.4, FL, 3.8, pintada([0.85, 0.95, 0.9]), techoM);
I.franja(LX, 7.4, FL, 1.3, toon([0.93, 0.94, 0.92], 0.8));
I.estante(LX - 2.2, FL - 0.2, 1.9, 1.7, 'frascos'); I.estante(LX - 2.2, FL - 0.2, 2.5, 1.7, 'frascos'); I.estante(LX + 2.3, FL - 0.2, 2.2, 1.5, 'botellas');
ventanaY(LX + 0.1, FL - 0.01, 2.4, 1.4, 1.3);
caja([2.4, 0.06, 0.5], [LX + 0.1, FL - 0.04, 3.4], madera); rotulo('LABORATORIO', 0.22, '#f3e2b8', LX + 0.1, FL - 0.08, 3.4, 2.2);
lampara(gLab, LX - 1.8, 4.3, 3.3); luces(gLab, LX, 1.2, 3.2, 14, FL);
const htl = I.mesa(LX + 0.2, 2.6, 2.6, 0.7, 0.76, madera);
const plomoM = liso([0.36, 0.38, 0.40], 0.55);
caja([1.4, 0.08, 0.85], [LX, 2.8, htl + 0.425], plomoM); caja([1.5, 0.12, 0.06], [LX, 2.8, htl + 0.86], hierro);
for (const s of [-1, 1]) caja([0.06, 0.25, 0.04], [LX + s * 0.6, 2.8, htl + 0.02], hierro);
rotulo('PLOMO', 0.15, '#f5f5f0', LX, 2.75, htl + 0.45, 1.1);
const vial = new THREE.Group(); vial.position.set(LX + 0.95, 2.5, htl); gLab.add(vial);
cil(0.12, 0.02, [0, 0, 0.01], metal, 18, vial); cil(0.035, 0.12, [0, 0, 0.08], liso([0.75, 0.85, 0.8], 0.1), 12, vial); cil(0.03, 0.08, [0, 0, 0.06], pintura, 12, vial);
const pinzas = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6).translate(0, 0.5, 0), metal); m.castShadow = true; gLab.add(m); return m; });
// máscara colgada de un gancho
const masc = new THREE.Group(); masc.position.set(LX - 1.0, FL - 0.1, 2.35); gLab.add(masc);
caja([0.26, 0.12, 0.3], [0, 0, 0], toon([0.2, 0.2, 0.22], 0.7), [0, 0, 0], masc); for (const s of [-1, 1]) { const f = cil(0.06, 0.1, [s * 0.15, -0.05, -0.12], toon([0.35, 0.36, 0.38], 0.7), 12, masc); f.rotation.x = Math.PI / 2; }
caja([0.03, 0.03, 0.2], [0, 0.02, 0.22], hierro, [0, 0, 0], masc);
R.poner('wooden_crate_02', [LX + 2.9, 3.5, 0], 0.3); R.poner('Barrel_01', [LX - 3.0, 3.2, 0], 1.1);

// ============================== COCINA ==============================
const gCoc = en(new THREE.Group()); mundo.add(gCoc);
const FC = 5.5;
I.baldosas(CX, 7.2, -3, FC, 0.55, [0.88, 0.80, 0.66], [0.55, 0.25, 0.18]); I.cuarto(CX, 7.2, FC, 3.7, pintada([1, 0.93, 0.72]), techoM);
const negroH = toon([0.12, 0.12, 0.13], 0.7), STOVE = V(CX - 1.55, FC - 0.5, 0);
caja([1.5, 0.8, 0.85], [STOVE.x, STOVE.y, 0.425], negroH); caja([1.6, 0.9, 0.06], [STOVE.x, STOVE.y, 0.88], toon([0.2, 0.2, 0.21], 0.7));
caja([0.5, 0.02, 0.35], [STOVE.x - 0.3, STOVE.y - 0.41, 0.45], toon([0.25, 0.25, 0.27], 0.7)); caja([0.2, 0.03, 0.04], [STOVE.x - 0.3, STOVE.y - 0.43, 0.6], metal);
cil(0.09, 2.9, [STOVE.x + 0.45, FC - 0.2, 2.35], negroH, 12);
I.estante(CX + 0.1, FC - 0.2, 2.2, 2.0, 'frascos'); I.estante(CX + 0.1, FC - 0.2, 1.6, 2.0, 'frascos');
ventanaY(CX + 2.0, FC - 0.01, 2.2, 1.2, 1.2); R.poner('wall_clock', [CX - 0.2, FC - 0.05, 3.05], 0, { centro: true });
const hmC = I.mesa(CX + 2.2, 3.2, 1.2, 0.8); caja([1.3 * K, 0.9 * K, 0.01], [CX + 2.2, 3.2, hmC + 0.006], toon([0.85, 0.3, 0.25], 0.85));
R.poner('wooden_bucket_01', [CX - 2.7, 4.2, 0], 0.4); luces(gCoc, CX, 1.5, 3.3, 16, FC);
const olla = new THREE.Group(); gCoc.add(olla);
cil(0.22, 0.24, [0, 0, 0], toon([0.55, 0.57, 0.6], 0.7), 22, olla); cil(0.235, 0.03, [0, 0, 0.12], toon([0.4, 0.42, 0.45], 0.7), 22, olla);
for (const s of [-1, 1]) caja([0.1, 0.04, 0.04], [s * 0.27, 0, 0.08], hierro, [0, 0, 0], olla);
const vapor = Array.from({ length: 6 }, (_, i) => ({ m: figura(bolaTex, [0.95, 0.95, 0.97]), f: i / 6 }));
const ardor = Array.from({ length: 4 }, () => figura(bolaTex, [1.6, 0.6, 0.2]));

// ============================== CASA ==============================
const gCasa = en(new THREE.Group()); mundo.add(gCasa);
const FH = 5.5;
caja([7.4, 9, 0.2], [HX, 1, -0.1], tablas); I.cuarto(HX, 7, FH, 3.7, pintada([0.95, 0.85, 0.75]), techoM);
for (let x = -3.4; x < 3.5; x += 0.45) caja([0.18, 0.02, 3.5], [HX + x, FH - 0.01, 1.85], toon([0.82, 0.66, 0.56], 0.85));        // empapelado a rayas
ventanaY(HX - 1.6, FH - 0.03, 2.1, 1.4, 1.5); for (const dx of [-1.05, 1.05]) caja([0.4, 0.08, 2.4], [HX - 1.6 + dx, FH - 0.12, 2.1], toon([0.55, 0.2, 0.2], 0.8));
caja([0.75, 0.06, 1.0], [HX + 1.3, FH - 0.04, 2.0], madera); caja([0.6, 0.05, 0.85], [HX + 1.3, FH - 0.08, 2.0], liso([0.7, 0.75, 0.8], 0.05));   // espejo
R.cuadro([HX + 2.6, FH - 0.03, 2.3], 0.5, 0.4); R.poner('wall_clock', [HX + 0.05, FH - 0.05, 2.9], 0, { centro: true });
R.poner('Rockingchair_01', [HX - 2.7, 3.6, 0], rad(35)); R.poner('ClassicNightstand_01', [HX + 2.7, 4.6, 0], 0);
R.poner('ceramic_vase_01', [HX + 2.7, 4.6, I.tope('ClassicNightstand_01')], 0); R.poner('potted_plant_02', [HX - 3.0, 4.9, 0], 0);
caja([3.0, 2.0, 0.02], [HX, 2.6, 0.01], toon([0.55, 0.2, 0.18], 0.8)); caja([2.6, 1.6, 0.025], [HX, 2.6, 0.012], toon([0.85, 0.7, 0.45], 0.8));
luces(gCasa, HX, 1.5, 3.3, 16, FH);

// ============================== OFICINA ==============================
const gOfi = en(new THREE.Group()); mundo.add(gOfi);
const FO = 5.5;
caja([8.4, 9, 0.2], [OX, 1, -0.1], tablasOsc); I.cuarto(OX, 8, FO, 3.8, pintada([0.86, 0.90, 0.80]), techoM);
I.franja(OX, 8, FO, 1.2, toon([0.38, 0.22, 0.12], 0.75));
I.contra('wooden_bookshelf_worn', OX - 2.6, FO); I.contra('drawer_cabinet', OX + 2.7, FO);
ventanaY(OX - 0.6, FO - 0.01, 2.3, 1.4, 1.5); R.poner('wall_clock', [OX + 1.3, FO - 0.05, 2.7], 0, { centro: true }); R.cuadro([OX + 1.3, FO - 0.03, 1.9], 0.5, 0.35);
caja([2.0, 0.06, 0.45], [OX - 0.6, FO - 0.04, 3.4], madera); rotulo('GERENCIA', 0.2, '#f3e2b8', OX - 0.6, FO - 0.08, 3.4, 1.8);
const hmO = I.mesa(OX + 0.6, 3.4, 1.8, 0.9, 0.76, madera);
R.poner('book_encyclopedia_set_01', [OX + 0.0, 3.5, hmO], 0.2); caja([0.3, 0.4, 0.01], [OX + 1.1, 3.3, hmO + 0.005], papel);
lampara(gOfi, OX, 2.6, 3.3); luces(gOfi, OX, 1.5, 3.2, 14, FO);
const hoja = new THREE.Group(); gOfi.add(hoja);
caja([0.46, 0.015, 0.6], [0, 0, 0], papel, [0, 0, 0], hoja); const ti = texto('INFECCIÓN', 0.075, '#b5231d', { ancho: 0.4, padre: hoja }); ti.position.set(0, -0.012, 0.12);
const ti2 = texto('DE AFUERA', 0.06, '#b5231d', { ancho: 0.4, padre: hoja }); ti2.position.set(0, -0.012, 0.0);
for (const z of [-0.12, -0.17, -0.22]) caja([0.32, 0.01, 0.012], [0, -0.012, z], plano([0.4, 0.4, 0.42]), [0, 0, 0], hoja);

// ============================== CALLE ==============================
const gCalle = en(new THREE.Group()); mundo.add(gCalle);
const YP = 6.0;
caja([34, 12, 0.2], [SX, -1, -0.1], adoquin); caja([34, YP - 2.8, 0.25], [SX, (YP + 2.8) / 2, 0.025], vereda); caja([34, 0.15, 0.27], [SX, 2.85, 0.03], liso([0.3, 0.31, 0.33], 0.8));
const revoques = [[1, 0.85, 0.7], [0.75, 0.85, 1], [1, 0.75, 0.75], [0.85, 1, 0.8]].map(pintada);
CI.fachada({ yp: YP, cara: 0, u0: SX - 16, u1: SX + 16, mats: [...revoques, ladrillo], alto: [9, 13], ancho: [6, 8], incendio: 0, propio: [[SX - 16, SX + 16]] });
const fCalle = { xp: 0, yp: YP, cara: 0, z: 0.15, mold: liso([0.92, 0.88, 0.80], 0.8) };
for (const u of [-4.8, -1.6, 1.6, 4.8]) CI.ventana(fCalle, SX + u, 0.15 + 1.5 * K, 1.0 * K, 1.3 * K, { planta: true });
const PUERTAS = [-3.2, 0, 3.2].map(u => {
  const x = SX + u; caja([1.5, 0.1, 2.85], [x, YP - 0.15, 1.57], marco);
  const bis = new THREE.Group(); bis.position.set(x - 0.62, YP - 0.21, 0.15); gCalle.add(bis);
  caja([1.24, 0.06, 2.62], [0.62, 0, 1.31], toon([0.30, 0.18, 0.10], 0.7), [0, 0, 0], bis); caja([1.0, 0.07, 0.9], [0.62, -0.01, 1.85], toon([0.24, 0.14, 0.08], 0.7), [0, 0, 0], bis);
  cil(0.04, 0.06, [1.08, -0.05, 1.25], dorado, 10, bis);
  caja([0.5, 0.02, 0.22], [x + 1.05, YP - 0.2, 1.75], dorado); rotulo('ABOGADO', 0.06, '#2a1a0a', x + 1.05, YP - 0.22, 1.75, 0.44);
  caja([1.8, 0.5, 0.15], [x, YP - 0.45, 0.22], liso([0.70, 0.66, 0.60], 0.8));
  R.poner('industrial_wall_lamp', [x - 1.0, YP - 0.12, 2.75], 0, { centro: true });
  return bis; });
for (const x of [-6.5, 6.5]) R.poner('street_lamp_01', [SX + x, 3.1, 0.15], 0);
R.poner('Barrel_01', [SX - 5.3, 5.4, 0.15], 0.3); R.poner('wooden_bucket_01', [SX + 5.6, 5.5, 0.15], 0.2); R.poner('painted_wooden_bench', [SX + 2.0, 5.55, 0.15], 0);
R.poner('wooden_crate_01', [SX - 6.0, 5.3, 0.15], 0.6);
R.suelo([SX - 12, -6, SX + 12, 2.8], { hojas: 0.6, papeles: 0.05, piedras: 0.3 }); R.suelo([SX - 12, 2.9, SX + 12, YP - 0.5], { z: 0.15, hojas: 1.2, papeles: 0.06, piedras: 0.3 });
CI.cables(SX - 8, SX + 8, [], 6.5);

// ============================== TRIBUNAL ==============================
const gTri = en(new THREE.Group()); mundo.add(gTri);
const FR = 6.0;
caja([9, 10, 0.2], [TX, 1, -0.1], tablasOsc); I.cuarto(TX, 8.4, FR, 4.2, pintada([0.95, 0.90, 0.78]), techoM);
I.franja(TX, 8.4, FR, 1.4, toon([0.40, 0.24, 0.13], 0.75));
for (const x of [-1.7, 1.95]) caja([0.35, 0.2, 4.0], [TX + x, FR - 0.1, 2.0], toon([0.45, 0.28, 0.15], 0.75));
const maderaOsc = toon([0.36, 0.21, 0.11], 0.72), JX = TX + 0.4;
caja([3.0, 0.9, 1.5], [JX, 4.9, 0.75], maderaOsc); caja([3.2, 1.0, 0.08], [JX, 4.9, 1.54], toon([0.30, 0.17, 0.09], 0.72));
for (const dx of [-1.0, 0, 1.0]) caja([0.7, 0.02, 0.9], [JX + dx, 4.44, 0.8], toon([0.42, 0.26, 0.14], 0.72));
caja([2.2, 0.06, 0.5], [JX, FR - 0.04, 3.55], madera); rotulo('TRIBUNAL', 0.24, '#f3e2b8', JX, FR - 0.08, 3.55, 2.0);
for (const dx of [-1.2, 1.2]) { const s = cil(0.22, 0.03, [JX + dx, FR - 0.05, 3.55], dorado, 32); s.rotation.x = Math.PI / 2; }
const martillo = new THREE.Group(); gTri.add(martillo); caja([0.22, 0.09, 0.09], [0, 0, 0], maderaOsc, [0, 0, 0], martillo); caja([0.03, 0.03, 0.26], [0, 0, -0.13], maderaOsc, [0, 0, 0], martillo);
// baranda de adelante
caja([5.4, 0.1, 0.08], [TX + 0.4, 2.35, 1.0], maderaOsc); for (let x = -2.2; x <= 3.0; x += 0.26) caja([0.05, 0.05, 0.95], [TX + x, 2.35, 0.5], maderaOsc);
// reloj de pared propio (las agujas corren cuando se posterga el juicio)
const reloj = new THREE.Group(); reloj.position.set(TX + 2.6, FR - 0.1, 2.95); gTri.add(reloj);
{ const d = cil(0.42, 0.06, [0, 0, 0], blancoT, 32, reloj); d.rotation.x = Math.PI / 2; const a = cil(0.46, 0.05, [0, 0.01, 0], madera, 32, reloj); a.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; caja([0.03, 0.01, 0.07], [Math.sin(an) * 0.34, -0.04, Math.cos(an) * 0.34], hierro, [0, an, 0], reloj); } }
const agujas = [[0.26, 0.035], [0.36, 0.022]].map(([l, w]) => { const p = new THREE.Group(); p.position.y = -0.05; reloj.add(p); caja([w, 0.01, l], [0, 0, l / 2 - 0.04], hierro, [0, 0, 0], p); return p; });
// atril con el dibujo del hueso (después, la ley)
const atril = new THREE.Group(); atril.position.set(TX - 2.75, 4.3, 0); gTri.add(atril);
for (const s of [-1, 1]) caja([0.05, 0.05, 2.0], [s * 0.45, 0.1, 1.0], madera, [0, s * 0.08, 0], atril);
caja([1.15, 0.04, 1.35], [0, 0, 1.55], papel, [0, 0, 0], atril); caja([1.25, 0.06, 0.06], [0, 0, 0.84], madera, [0, 0, 0], atril);
const gHueso = new THREE.Group(); atril.add(gHueso);
texto('HUESO', 0.14, '#3a2a1a', { familia: 'mano', ancho: 0.9, padre: gHueso }).position.set(0, -0.03, 2.08);
const huesoM = toon([0.96, 0.92, 0.80], 0.8), contornoM = plano([0.25, 0.2, 0.15]);
caja([0.16, 0.02, 0.72], [0, -0.03, 1.5], contornoM, [0, 0, 0], gHueso); caja([0.12, 0.03, 0.72], [0, -0.04, 1.5], huesoM, [0, 0, 0], gHueso);
for (const [dx, dz] of [[-0.09, 1.9], [0.09, 1.9], [-0.09, 1.1], [0.09, 1.1]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), huesoM); s.position.set(dx, -0.05, dz); s.scale.y = 0.2; gHueso.add(s); }
const puntos = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), pintura); m.position.set(entre(-0.05, 0.05), -0.07, 1.15 + i * 0.048 + entre(-0.02, 0.02)); gHueso.add(m); return m; });
const gLey = new THREE.Group(); atril.add(gLey);
texto('LEY', 0.3, '#1e2a5a', { padre: gLey, ancho: 0.9 }).position.set(0, -0.03, 1.85);
texto('ENFERMEDADES', 0.09, '#3a2a1a', { familia: 'mano', ancho: 1.0, padre: gLey }).position.set(0, -0.03, 1.5);
texto('DEL TRABAJO', 0.09, '#3a2a1a', { familia: 'mano', ancho: 1.0, padre: gLey }).position.set(0, -0.03, 1.36);
const htr = I.mesa(TX + 2.95, 3.3, 1.1, 0.7, 0.76, madera); caja([0.3, 0.4, 0.01], [TX + 2.8, 3.25, htr + 0.005], papel);
const pluma = caja([0.012, 0.012, 0.2], [0, 0, 0], hierro);
R.poner('potted_plant_01', [TX - 3.6, 5.3, 0], 0); lampara(gTri, TX - 1.0, 2.8, 3.7); lampara(gTri, TX + 1.8, 2.8, 3.7); luces(gTri, TX, 1.4, 3.5, 16, FR);
en(null);
CI.listo();

// ============================== personajes ==============================
const MUJER = { manos: 'mano_clara', calzado: 'zapato' };
const O = personaje({ ...MUJER, ropa: 'blusa_falda', sombrero: 'pelo_rodete_marron' });              // la protagonista
const C2 = personaje({ ...MUJER, ropa: 'blusa_falda_marron', sombrero: 'pelo_largo_negro' });         // la compañera que se ríe
const B1 = personaje({ ...MUJER, ropa: 'blusa_falda', sombrero: 'panuelo_azul' });
const B2 = personaje({ ...MUJER, ropa: 'blusa_falda_marron', sombrero: 'pelo_largo_rubio' });
const B3 = personaje({ ...MUJER, ropa: 'blusa_falda', sombrero: 'pelo_largo_rojo' });
const Q = personaje({ ropa: 'bata', sombrero: 'pelo_gris', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });      // el químico
const M = personaje({ ropa: 'traje', sombrero: 'pelo_negro', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' });     // el gerente
const G = personaje({ ropa: 'traje', sombrero: 'pelo_negro', extras: ['bigote'], manos: 'mano', calzado: 'zapato' });           // el de los guantes
const A = personaje({ ropa: 'traje_marron', sombrero: 'fedora', manos: 'mano_clara', calzado: 'zapato_marron' });              // el abogado
const J = personaje({ ropa: 'traje', sombrero: 'pelo_gris', extras: ['barba_bigote_gris'], manos: 'mano_clara', calzado: 'zapato' });  // el juez
const TODOS = [O, C2, B1, B2, B3, Q, M, G, A, J];
// materiales de los dibujos (compartidos): se oscurecen con la luz del taller
const pjDim = k0 => TODOS.forEach(p => { if (p.raiz.visible) p.raiz.traverse(o => { if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.material.map) o.material.color.setScalar(1.12 * k0); }); });

// poses de brazos (puntos en el cuerpo: x, z)
const brazoD = d => [POSES.quieto[0], d];
const LAB = brazoD([[0.27, 1.02], [0.54, 1.06], [0.33, 1.30]]);          // la mano bajo el mentón: el pincel va a los labios
const DIP = brazoD([[0.27, 1.02], [0.55, 0.66], [0.72, 0.36]]);          // moja en el frasco
const PINTA = brazoD([[0.27, 1.02], [0.47, 0.74], [0.40, 0.50]]);        // pinta el número
const MEJILLA = brazoD([[0.27, 1.02], [0.52, 1.10], [0.36, 1.44]]);       // la mano en la mandíbula
const GOLPEA = brazoD([[0.27, 1.02], [0.58, 1.18], [0.70, 1.40]]);        // golpea una puerta
const CARGA = [[[-0.27, 1.02], [-0.40, 0.72], [-0.30, 0.58]], [[0.27, 1.02], [0.40, 0.72], [0.30, 0.58]]];
const PINZA = brazoD([[0.27, 1.02], [0.62, 0.96], [0.86, 0.86]]);
const FIRMA = brazoD([[0.27, 1.02], [0.55, 0.70], [0.55, 0.42]]);
const MARTILLO = (u) => brazoD([[0.27, 1.02], [0.62, 1.0 + 0.25 * u], [0.75, 0.75 + 0.55 * u]]);
const suave = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
/** Ciclo labio -> frasco -> número. Devuelve la pose y qué tan cerca está de cada lugar. */
function ciclo(t, t0, per) {
  const u = (((t - t0) / per) % 1 + 1) % 1, KEYS = [LAB, DIP, PINTA];
  // labio (lo más largo: es el gesto del gancho), frasco, número; cada tramo = [desde, empieza a moverse, llega]
  const T = [[0, 0.33, 0.43], [0.43, 0.56, 0.66], [0.66, 0.88, 1.0]], s = T.findIndex(([a, , c2]) => u >= a && u < c2), f = suave((u - T[s][1]) / (T[s][2] - T[s][1]));
  const w = [0, 0, 0]; w[s] += 1 - f; w[(s + 1) % 3] += f;
  return { brazos: mezclar(KEYS[s], KEYS[(s + 1) % 3], f), w };
}

// el pincel (uno por pintora): mango de madera y punta con pintura
const pinceles = [0, 1, 2, 3].map(() => { const g = new THREE.Group(); mundo.add(g);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.22, 8).translate(0, 0.11, 0), liso([0.55, 0.35, 0.18], 0.6)); m.castShadow = true; g.add(m);
  const p = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.075, 8).translate(0, 0.255, 0), pintura); g.add(p); return g; });
const up = V(0, 1, 0), tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const boca = P => mundo.worldToLocal(P.punto(0.02, 1.5));
function pincelEn(i, P, br, w, puesto) {
  const g = pinceles[i]; g.visible = true; const h = manoMundo(P, br[1] ? br : br); g.position.copy(h);
  const ob = boca(P), fr = puesto.fra.position.clone().add(V(0, 0, 0.12)), es = puesto.esf.position.clone().add(V(-0.04, -0.04, 0.05));
  tmp.set(0, 0, 0).addScaledVector(ob, w[0]).addScaledVector(fr, w[1]).addScaledVector(es, w[2]).sub(h);
  const d = tmp.length(); g.quaternion.setFromUnitVectors(up, tmp.normalize()); g.scale.set(1, Math.min(1.5, Math.max(0.6, d / 0.27)), 1);
}
const pincelFuera = () => pinceles.forEach(g => { g.visible = false; });
const brilloBoca = [0, 1].map(() => figura(bolaTex, [1.2, 3.0, 0.8]));
const brilloDedos = figura(bolaTex, [1.2, 3.0, 0.8]);

// ---------- cámara ----------
const ob = [OP[0], OP[1]], cp = [CP[0], CP[1]];
k.shots([
  { t: 0, pos: [ob[0] + 1.3, 0.1, 2.15], look: [ob[0] + 0.1, ob[1], 1.7], des: 0.6 },
  { t: 1.2, pos: [ob[0] + 0.45, 1.0, 1.95], look: [ob[0] + 0.15, ob[1], 1.85], foco: 2.1, des: 1.0 },
  { t: gestoT - 0.15, pos: [0.3, -2.2, 2.15], look: [0.2, 4.0, 1.6], des: 0.35 },
  { t: c[1], pos: [ob[0] + 0.9, 1.0, 1.75], look: [ob[0] + 0.3, ob[1] - 0.2, 1.2], foco: 2.1, des: 1.4 },
  { t: oscT - 0.1, pos: [0.4, -1.4, 2.1], look: [0.2, 4.0, 1.4], des: 0.35 },
  { t: c[2], pos: [cp[0] + 0.2, 0.1, 2.05], look: [cp[0], cp[1], 1.85], des: 0.5 },
  { t: dientesT - 0.2, pos: [cp[0] + 0.05, 1.5, 1.98], look: [cp[0], cp[1], 2.0], foco: 1.55, des: 1.2 },
  { t: c[3], pos: [ob[0] + 0.7, 0.55, 1.85], look: [ob[0] + 0.3, ob[1], 1.55], foco: 2.5, des: 0.9 },
  { t: unaT - 0.1, pos: [-0.2, -2.6, 2.2], look: [0.0, 4.5, 1.7], des: 0.35 },
  { t: c[4], pos: [LX + 0.3, -1.6, 2.2], look: [LX + 0.2, 3.5, 1.7], cut: true, des: 0.35 },
  { t: pinzasT - 0.25, pos: [LX + 0.55, 0.3, 1.9], look: [LX + 0.45, 3.0, 1.55], foco: 2.6, des: 0.8 },
  { t: plomoT - 0.1, pos: [LX - 0.2, 0.2, 2.15], look: [LX, 3.2, 1.75], des: 0.5 },
  { t: c[5], pos: [CX - 0.6, -1.7, 2.15], look: [CX - 0.6, 4.0, 1.4], cut: true, des: 0.4 },
  { t: manoT - 0.6, pos: [CX + 0.2, 0.6, 1.9], look: [CX + 0.1, 4.0, 1.4], des: 0.6 },
  { t: c[6], pos: [HX + 0.2, -1.4, 2.1], look: [HX - 0.1, 4.0, 1.7], cut: true, des: 0.4 },
  { t: mandT - 0.4, pos: [HX - 0.1, 1.4, 2.0], look: [HX - 0.2, 3.3, 2.0], foco: 1.9, des: 1.0 },
  { t: c[7], pos: [OX - 0.2, -1.6, 2.15], look: [OX + 0.1, 4.0, 1.7], cut: true, des: 0.4 },
  { t: infT - 0.3, pos: [OX + 0.6, 1.6, 1.95], look: [OX + 0.6, 4.0, 1.75], foco: 2.1, des: 1.0 },
  { t: c[8], pos: [SX - 3.0, -1.9, 2.1], look: [SX - 3.0, 5.5, 1.9], cut: true, des: 0.35 },
  { t: dosT - 0.3, pos: [SX - 0.6, -2.4, 2.4], look: [SX + 0.2, 5.5, 2.4], des: 0.3 },
  { t: abogT - 0.1, pos: [SX + 2.8, 0.6, 2.0], look: [SX + 3.0, 5.5, 1.8], des: 0.45 },
  { t: c[9], pos: [TX + 0.4, -2.3, 2.2], look: [TX + 0.4, 4.5, 1.8], cut: true, des: 0.35 },
  { t: enfT - 0.3, pos: [TX + 0.3, 0.8, 2.0], look: [TX + 0.3, 3.0, 1.95], des: 0.7 },
  { t: cincoT - 0.15, pos: [TX + 0.4, -2.0, 2.15], look: [TX + 0.4, 4.0, 1.6], des: 0.35 },
  { t: c[10], pos: [TX - 2.1, 1.6, 2.0], look: [TX - 2.6, 4.3, 1.6], des: 0.6 },
  { t: tragT - 0.15, pos: [TX - 2.65, 2.75, 1.6], look: [TX - 2.75, 4.3, 1.55], foco: 1.55, des: 1.3 },
  { t: huesosT - 0.4, pos: [TX - 2.7, 3.1, 1.6], look: [TX - 2.75, 4.3, 1.55], foco: 1.2, des: 1.3, glide: true },
  { t: c[11], pos: [JX - 0.3, 3.55, 2.35], look: [JX, 5.5, 2.2], des: 0.6 },
  { t: postT + 1.0, pos: [TX + 2.4, 3.6, 2.6], look: [TX + 2.6, FR, 2.85], foco: 2.4, des: 1.0 },
  { t: c[12], pos: [TX + 2.7, 0.9, 2.05], look: [TX + 2.8, 3.7, 1.55], des: 0.5 },
  { t: dolT - 0.2, pos: [TX + 0.8, -2.2, 2.2], look: [TX + 0.9, 4.0, 1.7], des: 0.35 },
  { t: c[13], pos: [TX - 2.15, 0.7, 2.0], look: [TX - 2.25, 4.3, 1.6], des: 0.4 },
  { t: c[14], pos: [ob[0] + 0.9, -0.3, 1.95], look: [ob[0] + 0.2, ob[1], 1.6], cut: true, des: 0.6 },
  { t: ensT - 0.3, pos: [ob[0] + 0.25, 1.75, 1.9], look: [ob[0] + 0.12, ob[1], 1.85], foco: 1.35, des: 1.2 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('PINTURA CON RADIO', Math.max(2.5, oscT - 0.3), c[2] - 0.05, 72);
grande('2 AÑOS', dosT - 0.05, c[9] - 0.05, 96);
grande('Nueva Jersey · 1928', veintT - 0.2, dolT - 0.25, 66);
tag({ text: 'Compañera', en: () => C2.punto(0, 1.95), off: [-160, -230], from: c[2] + 0.1, to: segT });
tag({ text: 'Químico', en: () => Q.punto(0, 1.95), off: [-170, -220], from: labT, to: pinzasT - 0.3 });
tag({ text: 'Pinzas', en: [LX + 0.9, 2.55, 1.2], off: [130, -300], from: pinzasT, to: c[5] - 0.1 });
tag({ text: 'Gerente', en: () => M.punto(0, 1.95), off: [160, -230], from: c[7] + 0.15, to: infT - 0.35 });
tag({ text: 'Abogado', en: () => A.punto(0, 1.95), off: [-170, -230], from: abogT + 0.3, to: c[9] - 0.1 });
grande('$10.000 cada una', dolT - 0.1, c[13] - 0.1, 80);

// ---------- sonidos ----------
sfx(0.3, 'tap', 0.3); sfx(labiosT, 'tap', 0.35); sfx(OSC0, 'clang', 0.4); sfx(oscT, 'riser', 0.35);
sfx(rieT, 'pop', 0.3); sfx(c[3] + 0.2, 'tap', 0.3); sfx(c[3] + 0.8, 'tap', 0.3); sfx(c[3] + 1.4, 'tap', 0.3);
sfx(pinzasT, 'clang', 0.35); sfx(guantesT, 'thud', 0.4); sfx(manoT + 0.2, 'hiss', 0.45); sfx(manoT + 0.25, 'pop', 0.4);
sfx(mandT, 'thud', 0.3); sfx(infT, 'tap', 0.4);
for (const d of [0, 0.7]) sfx(demT + 0.5 + d, 'tap', 0.5); sfx(dosT + 0.5, 'tap', 0.5); sfx(abogT, 'roll', 0.3);
sfx(cincoT, 'thud', 0.4); sfx(tragT, 'riser', 0.35); sfx(postT + 0.3, 'clang', 0.5); sfx(tiempoT - 0.4, 'roll', 0.35);
sfx(arregloT + 0.2, 'tap', 0.4); sfx(leyT, 'thud', 0.45); sfx(relojT, 'tap', 0.35);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
let oscuro = 0;
const luzBase = L.luz.intensity, envBase = L.scene.environmentIntensity;
function taller(t, on) {
  gTaller.visible = on;
  const d = on ? prog(t, OSC0, OSC0 + 0.4) * (1 - prog(t, OSC1, OSC1 + 0.4)) : 0, kl = 1 - 0.9 * d; oscuro = d;
  lucesT.forEach(([l, kk]) => { l.intensity = kk * kl; }); L.luz.intensity = luzBase * (1 - 0.92 * d); L.scene.environmentIntensity = envBase * (1 - 0.85 * d);
  vidrioT.emissiveIntensity = 0.35 * (1 - d); dimBasic.forEach(m => m.color.setScalar(1 - 0.8 * d));
  glow.forEach(m => m.color.setRGB(...m.userData.base.map(v => v * (1 + 2.4 * d)))); dimToon.forEach(([m, b]) => m.uniforms.uColor.value.copy(b).multiplyScalar(1 - 0.8 * d));
  if (!on) return;
  const final = t >= c[14];
  // la protagonista
  if (!final) {
    // gancho: el pincel en los labios desde el cuadro 0; en "Labio, pintura, número" una vuelta por palabra
    const per3 = Math.max(1.0, (unaT - c[3]) + 0.05);
    const cy = t < labiosT + 0.5 ? { brazos: mezclar(LAB, PINTA, 0.06 + 0.06 * Math.sin(t * 7)), w: [1, 0, 0] }
      : t >= c[3] - 0.15 && t < unaT ? ciclo(t, c[3] - 0.15 * per3, per3) : ciclo(t, labiosT + 0.5 - 0.33 * 2.4, 2.4);
    const asusta = t > matandoT - 0.1 && t < c[1];
    O.posar(vivo({ x: OP[0], y: OP[1], cara: t < c[1] ? (asusta ? 'serio' : 'normal') : t < c[2] ? 'sonrisa' : t < c[3] ? 'neutro' : 'serio', brazos: cy.brazos }, t, 0));
    pincelEn(0, O, cy.brazos, cy.w, puestos[0]);
    ver(brilloBoca[0], d > 0.3, ...boca(O).toArray().map((v, i) => i === 1 ? v - 0.05 : v), 0.16 * cy.w[0] + 0.05, 0.12 * cy.w[0] + 0.04, 0.9 * d);
  } else {
    const baja = prog(t, relojT - 0.2, relojT + 0.4), br = mezclar(LAB, DIP, baja);
    O.posar(vivo({ x: OP[0], y: OP[1], cara: t > ensT - 0.2 ? 'triste' : 'serio', brazos: br }, t, 0));
    pincelEn(0, O, br, [1 - baja, baja, 0], puestos[0]); brilloBoca[0].visible = false;
  }
  // la compañera: pinta, y en la frase 3 se ríe mostrando los dientes pintados
  const rie = t >= c[2] && t < c[3];
  const cy2 = ciclo(t, 0.4, 2.4), br2 = rie ? mezclar(POSES.quieto, ENCOGE, 0.6) : cy2.brazos;
  C2.posar(vivo({ x: CP[0], y: CP[1], cara: rie ? 'feliz' : t < c[1] ? 'normal' : 'sonrisa', brazos: br2, alto: rie ? 0.06 * Math.abs(Math.sin(t * 12)) : 0, ladeo: rie ? 6 * Math.sin(t * 12) : 0 }, rie ? t * 0.4 : t, 2));
  if (rie || final) pinceles[1].visible = false; else pincelEn(1, C2, cy2.brazos, cy2.w, puestos[1]);
  ver(brilloBoca[1], rie && t > dientesT - 0.3, ...boca(C2).toArray().map((v, i) => i === 1 ? v - 0.06 : i === 2 ? v - 0.06 : v), 0.22, 0.12, 0.95);
  // las del fondo
  [[B1, B1P, 2, 2.6, 4], [B2, B2P, 3, 2.3, 6]].forEach(([P, p, i, per, f]) => { const a = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / per + f), cy = { brazos: mezclar(DIP, PINTA, a), w: [0, 1 - a, a] }; /* las del fondo solo mojan y pintan: de lejos el pincel en la boca les cruzaba la cara */ P.posar(vivo({ x: p[0], y: p[1], cara: 'normal', brazos: cy.brazos }, t, f)); pincelEn(i, P, cy.brazos, cy.w, puestos[i]); });
  brilloDedos.visible = false;
}
function lab(t, on) {
  gLab.visible = on; if (!on) { pinzas.forEach(m => { m.visible = false; }); return; }
  const br = mezclar(POSES.quieto, PINZA, prog(t, c[4] + 0.2, pinzasT - 0.1));
  Q.posar(vivo({ x: LX - 0.05, y: 3.25, cara: t > plomoT ? 'serio' : 'neutro', brazos: br }, t, 1));
  const h = manoMundo(Q, br), tip = vial.position.clone().add(V(0, 0, 0.16 + 0.05 * prog(t, pinzasT, plomoT) + 0.02 * Math.sin(t * 3)));
  pinzas.forEach((m, i) => { m.visible = true; m.position.copy(h); tmp.copy(tip).add(V(i ? 0.02 : -0.02, 0, 0)).sub(m.position); m.scale.set(1, tmp.length(), 1); m.quaternion.setFromUnitVectors(up, tmp.normalize()); });
  vial.position.z = htl + 0.15 * prog(t, pinzasT, plomoT);
}
function cocina(t, on) {
  gCoc.visible = on; if (!on) { [...vapor.map(v => v.m), ...ardor].forEach(m => { m.visible = false; }); return; }
  const levanta = prog(t, c[5] + 0.2, guantesT), pasa = prog(t, guantesT + 0.3, manoT - 0.1), quema = t > manoT + 0.15;
  const brG = mezclar(POSES.quieto, CARGA, levanta);
  G.posar(vivo({ x: CX - 0.55, y: 4.0, cara: quema ? 'canchero' : 'sonrisa', brazos: brG }, t, 2));
  const brO = quema ? TAPA : mezclar(POSES.quieto, ACERCA, pasa);
  O.posar(vivo({ x: CX + 0.75, y: 3.7, cara: quema ? 'sorpresa' : 'normal', brazos: brO, alto: hop(t, manoT + 0.15, 0.25), aplastar: settle(t, manoT + 0.15, 0.15) }, t, 0));
  const hg = manoMundo(G, brG), base = V(STOVE.x, STOVE.y - 0.1, 1.04);
  if (levanta < 1) olla.position.lerpVectors(base, V(CX - 0.55, 3.75, 1.3), levanta); else olla.position.set(CX - 0.55 + 0.45 * pasa, 3.75 - 0.05 * pasa, 1.3);
  vapor.forEach((v, i) => { const u = (t * 0.5 + v.f) % 1; ver(v.m, true, olla.position.x + 0.1 * Math.sin(u * 6 + i), olla.position.y - 0.02, olla.position.z + 0.15 + 0.8 * u, 0.15 + 0.3 * u, 0.15 + 0.3 * u, 0.6 * (1 - u)); });
  const hm = manoMundo(O, mezclar(POSES.quieto, ACERCA, 1));
  ardor.forEach((m, i) => { const u = (t - manoT - 0.15 - i * 0.06) / 0.5; ver(m, u > 0 && u < 1, hm.x + 0.15 * Math.cos(i * 1.7) * u, hm.y - 0.05, hm.z + 0.2 * u, 0.1 + 0.12 * u, 0.1 + 0.12 * u, 0.9 * (1 - u)); });
  void hg;
}
function casa(t, on) {
  gCasa.visible = on; if (!on) return;
  const k0 = prog(t, c[6] + 0.3, dientes7T + 0.1);
  O.posar(vivo({ x: HX - 0.2, y: 3.3, cara: t > mandT - 0.2 ? 'triste' : 'neutro', brazos: mezclar(POSES.quieto, MEJILLA, k0), ladeo: -6 * k0 }, t * 0.7, 0));
}
function oficina(t, on) {
  gOfi.visible = on; if (!on) { hoja.visible = false; return; }
  const muestra = prog(t, infT - 0.5, infT), br = mezclar(POSES.jarras, brazoD([[0.27, 1.02], [0.6, 1.1], [0.62, 1.45]]), muestra);
  M.posar(vivo({ x: OX + 0.6, y: 4.1, cara: muestra > 0.5 ? 'canchero' : 'serio', brazos: br }, t, 3));
  const h = manoMundo(M, br); hoja.visible = true; hoja.position.set(h.x + 0.05, h.y - 0.08, h.z + 0.05 + 0.03 * Math.sin(t * 4)); hoja.rotation.z = M.raiz.rotation.z;
  O.posar(vivo({ x: OX - 0.9, y: 2.7, cara: t > infT + 0.3 ? 'enojado' : 'serio', brazos: t > infT + 0.3 ? 'jarras' : 'quieto' }, t, 0));
}
function calle(t, on) {
  gCalle.visible = on; if (!on) return;
  // golpea dos puertas que no abren y llega a la tercera
  const ux = t < demT + 0.2 ? SX - 4.4 : t < dosT ? lerp(SX - 3.2, SX - 3.2, 0) : null;
  const puertasX = [SX - 3.2, SX, SX + 3.2], t1 = demT + 0.3, t2 = dosT + 0.2, t3 = abogT - 0.4;
  let pose;
  if (t < t1) pose = { ...camina(t, c[8] - 0.2, t1, SX - 5.0, puertasX[0] - 0.5, 4.5), cara: 'serio' };
  else if (t < t1 + 1.1) pose = { x: puertasX[0] - 0.5, y: 4.5, cara: 'serio', brazos: mezclar(GOLPEA, POSES.quieto, 0.5 + 0.5 * Math.sin((t - t1) * 14)) };
  else if (t < t2) pose = { ...camina(t, t1 + 1.1, t2, puertasX[0] - 0.5, puertasX[1] - 0.5, 4.5), cara: 'triste' };
  else if (t < t2 + 0.8) pose = { x: puertasX[1] - 0.5, y: 4.5, cara: 'triste', brazos: mezclar(GOLPEA, POSES.quieto, 0.5 + 0.5 * Math.sin((t - t2) * 14)) };
  else if (t < t3) pose = { ...camina(t, t2 + 0.8, t3, puertasX[1] - 0.5, puertasX[2] - 0.6, 4.5), cara: 'neutro' };
  else pose = { x: puertasX[2] - 0.6, y: 4.5, cara: t > abogT + 0.3 ? 'sonrisa' : 'neutro', brazos: t < abogT ? mezclar(GOLPEA, POSES.quieto, 0.5 + 0.5 * Math.sin((t - t3) * 14)) : 'quieto' };
  O.posar(vivo(pose, t, 0)); void ux;
  const abre = prog(t, abogT - 0.1, abogT + 0.4);
  PUERTAS.forEach((p, i) => { p.rotation.z = i === 2 ? -1.3 * abre : 0; });
  if (abre > 0.3) A.posar(vivo({ x: puertasX[2] + 0.5, y: lerp(5.6, 4.7, prog(t, abogT + 0.2, abogT + 0.8)), cara: 'serio', brazos: t > animeT - 0.2 ? 'saludo' : 'quieto' }, t, 4));
  else A.posar(oculto);
}
const FILA = [-1.0, -0.3, 0.4, 1.1, 1.8].map(x => TX + x);
function tribunal(t, on) {
  gTri.visible = on; if (!on) { martillo.visible = pluma.visible = false; return; }
  const ley = t >= c[13]; gHueso.visible = !ley; gLey.visible = ley;
  puntos.forEach((m, i) => { m.visible = t > tragT + 0.1 + i * ((huesosT + 0.5 - tragT) / 16); });
  // las cinco: entran una por una en la frase 10
  const entra = i => prog(t, cincoT - 0.6 + i * 0.12, cincoT - 0.1 + i * 0.12);
  [C2, O, B1, B2, B3].forEach((P, i) => {
    const k0 = i < 2 ? 1 : entra(i - 2);
    if (k0 <= 0) { P.posar(oculto); return; }
    const enferma = P === C2 && t > enfT - 0.5 && t < c[10];
    P.posar(vivo({ x: FILA[i], y: lerp(1.0, 3.0, suave(k0)), cara: enferma ? 'triste' : t > dolT ? 'serio' : t > postT + 0.2 && t < c[12] ? 'enojado' : 'serio',
      brazos: enferma ? MEJILLA : t > leyT ? 'quieto' : 'quieto', ladeo: enferma ? -6 : 0 }, t, i * 1.3));
  });
  A.posar(vivo({ x: t >= c[13] ? TX - 1.75 : TX - 1.95, y: 3.6, cara: 'serio', brazos: t >= c[10] && t < c[11] ? SENALA_IZQ : 'quieto' }, t, 4));
  // el juez y el martillo
  const golpe = Math.max(0, Math.sin(clamp01((t - postT) / 0.9) * Math.PI * 2)) * (t > postT && t < postT + 0.9 ? 1 : 0);
  const brJ = t > postT - 0.3 && t < postT + 1.2 ? MARTILLO(golpe) : 'quieto';
  J.posar(vivo({ x: JX, y: 5.5, cara: t > postT - 0.3 && t < c[12] ? 'serio' : 'neutro', brazos: brJ }, t, 5));
  const hj = manoMundo(J, typeof brJ === 'string' ? POSES.quieto : brJ); martillo.visible = typeof brJ !== 'string'; martillo.position.set(hj.x, hj.y - 0.05, hj.z + 0.1);
  // reloj: corre rápido mientras se posterga
  const corre = t > postT ? (Math.min(t, c[12] + 0.5) - postT) : 0;
  agujas[0].rotation.y = 1.2 + corre * 2.2; agujas[1].rotation.y = 0.3 + corre * 26;
  // el gerente firma
  const firma = t >= c[12] && t < c[13], brM = firma ? FIRMA : 'jarras';
  M.posar(vivo({ x: TX + 2.95, y: 3.85, cara: firma ? 'serio' : t > c[13] ? 'triste' : 'canchero', brazos: brM }, t, 3));
  pluma.visible = firma; if (firma) { const h = manoMundo(M, FIRMA); pluma.position.set(h.x + 0.04 * Math.sin(t * 9), h.y - 0.05, h.z - 0.02); pluma.rotation.y = 0.5; }
}
k.run(t => {
  const x = camera.position.x, set = Math.round(x / 60) * 60;
  TODOS.forEach(p => p.posar(oculto)); pincelFuera(); brilloBoca.forEach(m => { m.visible = false; });
  taller(t, set === 0); lab(t, set === LX); cocina(t, set === CX); casa(t, set === HX); oficina(t, set === OX); calle(t, set === SX); tribunal(t, set === TX);
  pjDim(1 - 0.72 * oscuro);
});
