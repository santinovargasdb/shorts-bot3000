// "Se metió un TUBO de 60 cm hasta el corazón… y lo echaron del hospital" (historia, lote 5) — pasado al look nuevo (23-dic).
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Decorados (interiores con kitInterior), lado a lado en x:
//   RAYOS (0): pantalla verde con el cuerpo dibujado, el tubo que avanza hasta el corazón y la regla de 60 cm.
//   PASILLO (60): la puerta "PROHIBIDO / CARDIOLOGÍA", el armario de vidrio con los tubos y el candado.
//   DESPACHO (120): el director (traje, bigote) detrás del escritorio.
//   QUIRÓFANO (180): camilla, lámpara, mesa de instrumentos; la enfermera acostada y sujeta.
//   AULA (240): el cirujano famoso tira la placa y lo echa; la carpa de circo.
//   PARED (300): el electricista pasa un cable por el caño de un enchufe a otro.
//   NOBEL (360): escenario con telón, los dos médicos que leen, la medalla y la carpa que se desinfla.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, relleno, popIn, hop, settle, vivo, camina, habla, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';

const k = await montar('cateter');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, texto, personaje, en } = L;
const azar = rng(29);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const XR = 0, XP = 60, XD = 120, XQ = 180, XA = 240, XW = 300, XN = 360, F = 5.5;

// ---------- tiempos ----------
const corT = at('corazon', 0);
const permT = at('permiso', c[1]);
const niegaT = at('niega', c[2]), prohT = at('prohibido', c[2]);
const vivaT = at('viva', c[3]);
const mismoT = at('mismo', c[4]);
const guardT = at('guardados', c[5]), enfT = at('enfermera', c[5]);
const condT = at('condicion', c[6]), expT = at('experimento', c[6]);
const acuT = at('acuesta', c[7]), sujT = at('sujeta', c[7]), limT = at('limpia', c[7]);
const propT = at('propio', c[8]);
const meteT = at('mete', c[9]), sueltaT = at('suelta', c[9]);
const puntaT = at('punta', c[10]), bajanT = at('bajan', c[10]);
const frenteT = at('frente', c[11]), sigueT = at('sigue', c[11]), sesT = at('sesenta', c[11]);
const apT = at('aparece', c[12]), cor12T = at('corazon', c[12]);
const echanT = at('echan', c[13]), cirT = at('cirujano', c[13]), circoT = at('circo', c[13]);
const dejaT = at('deja', c[14]), espT = at('especialidad', c[14]);
const venasT = at('venas', c[15]), comoT = at('como', c[15]), cableT = at('cable', c[15]), otroT = at('otro', c[15]);
const leenT = at('leen', c[16]), usanT = at('usan', c[16]);
const tresT = at('tres', c[17]), nobelT = at('nobel', c[17]);
const termT = at('termino', c[18]), nob18T = at('nobel', c[18]);

// ---------- materiales ----------
const [revoque, tablas] = await Promise.all([L.pbr('beige_wall_001', 0.5), L.pbr('brown_planks_05', 0.8)]);
const pintada = col => { const m = revoque.clone(); m.color.setRGB(...col); return m; };
const techo = plano([0.94, 0.94, 0.92], false);
const metal = liso([0.6, 0.62, 0.65], 0.3), gris = toon([0.55, 0.57, 0.60], 0.7), negro = toon([0.08, 0.08, 0.10], 0.7);
const blanco = toon([0.95, 0.95, 0.93], 0.8), madera = liso([0.35, 0.20, 0.10], 0.6), maderaC = liso([0.62, 0.42, 0.24], 0.6);
const rojo = toon([0.85, 0.14, 0.12], 0.72), oro = toon([1.0, 0.78, 0.18], 0.6), vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25);
await L.cargarPiezas();
const R = await relleno(L, ['casa', 'oficina', 'negocio'], 17);
const I = kitInterior(L, R), K = I.K || 1.25;
const { figura, ver, bolaTex, manoMundo } = efectos(L);
const rotulo = (txt, alto, color, x, y, z, ancho, familia = 'cartel') => { const t = texto(txt, alto, color, { ancho, familia }); t.position.set(x, y, z); return t; };
const grupos = [];
const sala = (X, pared, franjaMat) => { const g = en(new THREE.Group()); mundo.add(g); grupos.push([X, g]);
  I.baldosas(X, 7.4, -3, F, 0.6, [0.88, 0.89, 0.86], [0.76, 0.78, 0.76]); I.cuarto(X, 7.4, F, 3.8, pintada(pared), techo);
  if (franjaMat) I.franja(X, 7.4, F, 1.1, franjaMat); return g; };
// línea de dibujo (tubo) que crece de a poco
const SEG = 64;
function linea(pts, r, mat, padre) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.3), SEG, r, 6), mat);
  m.frustumCulled = false; padre.add(m); return u => { m.visible = u > 0.01; m.geometry.setDrawRange(0, Math.floor(clamp01(u) * SEG) * 36); }; }
// carpa de circo de juguete
function carpa(padre) { const g = new THREE.Group(); padre.add(g);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.55, 16).rotateX(Math.PI / 2), blanco); base.position.z = 0.275; g.add(base);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, s = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.56), rojo); s.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.28); s.rotation.z = a + Math.PI / 2; g.add(s); }
  const cono = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.6, 16).rotateX(Math.PI / 2), rojo); cono.position.z = 0.85; g.add(cono);
  const asta = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35).rotateX(Math.PI / 2), negro); asta.position.z = 1.3; g.add(asta);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.13), toon([1, 0.85, 0.15], 0.7)); band.position.set(0.11, 0, 1.4); g.add(band);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }

// ============================== RAYOS ==============================
const gR = sala(XR, [0.55, 0.62, 0.58], toon([0.30, 0.42, 0.38], 0.8));
const SX = XR + 0.9, SZ = 2.15, SW = 2.3, SH = 2.5, SY = F - 0.06;              // pantalla fluorescente
caja([SW + 0.3, 0.2, SH + 0.3], [SX, F - 0.1, SZ], negro);
caja([SW, 0.05, SH], [SX, F - 0.22, SZ], plano([0.15, 0.55, 0.25]));
const fosfo = plano([0.55, 1.6, 0.6]), corazonMat = plano([1.6, 0.45, 0.4]);
const PY = F - 0.26, enP = (u, v) => V(SX - SW / 2 + u * SW, PY, SZ - SH / 2 + v * SH);
// el cuerpo dibujado en la pantalla: torso, hombro y brazo extendido hacia la izquierda
const contorno = [[0.62, 0.05], [0.62, 0.62], [0.52, 0.74], [0.18, 0.70], [0.05, 0.66]].map(([u, v]) => enP(u, v));
linea(contorno, 0.018, fosfo, gR)(1);
linea([[0.05, 0.58], [0.20, 0.60], [0.42, 0.60], [0.48, 0.52], [0.48, 0.05]].map(([u, v]) => enP(u, v)), 0.018, fosfo, gR)(1);
linea([[0.55, 0.86], [0.60, 0.95], [0.72, 0.97], [0.80, 0.90], [0.76, 0.80], [0.62, 0.78]].map(([u, v]) => enP(u, v)), 0.018, fosfo, gR)(1);   // cabeza
const corazon = new THREE.Group(); gR.add(corazon); corazon.position.copy(enP(0.56, 0.42)); corazon.position.y = PY - 0.02;
for (const dx of [-0.09, 0.09]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), corazonMat); b.scale.y = 0.2; b.position.set(dx, 0, 0.05); corazon.add(b); }
{ const p = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.3, 4).rotateX(-Math.PI / 2), corazonMat); p.scale.y = 0.2; p.position.z = -0.1; p.rotation.y = 0; corazon.add(p); }
const tuboPts = [[0.07, 0.63], [0.25, 0.645], [0.42, 0.65], [0.50, 0.58], [0.53, 0.48], [0.555, 0.42]].map(([u, v]) => enP(u, v));
tuboPts.forEach(p => { p.y = PY - 0.04; });
const tuboPant = linea(tuboPts, 0.03, plano([2.2, 2.2, 2.0]), gR);
// la regla pintada al costado
caja([0.1, 0.04, 2.2], [SX + SW / 2 + 0.35, F - 0.1, SZ], toon([0.95, 0.85, 0.3], 0.7));
for (let i = 0; i <= 6; i++) { const z = SZ - 1.05 + i * 0.35; caja([i % 3 ? 0.08 : 0.16, 0.03, 0.025], [SX + SW / 2 + 0.33, F - 0.13, z], negro);
  if (i % 3 === 0 || i === 6) rotulo(String(i * 10), 0.11, '#1e1428', SX + SW / 2 + 0.62, F - 0.12, z, 0.3); }
// lo de la sala: aparato de rayos colgado, mesa con placas, reloj
caja([0.9, 0.7, 0.6], [XR - 1.6, 3.6, 3.2], gris); cil(0.08, 0.5, [XR - 1.6, 3.6, 3.65], metal, 10); caja([0.5, 0.5, 0.25], [XR - 1.6, 3.6, 2.8], negro);
R.poner('wall_clock', [XR - 2.3, F - 0.05, 3.0], 0, { centro: true });
const hm0 = I.mesa(XR - 2.6, 4.6, 1.2, 0.7); for (let i = 0; i < 3; i++) caja([0.4, 0.5, 0.01], [XR - 2.8 + i * 0.25, 4.6, hm0 + 0.01 + i * 0.012], toon([0.10, 0.14, 0.18], 0.8));
rotulo('RAYOS X', 0.16, '#1e2a5a', XR - 1.6, F - 0.06, 3.35, 1.2); caja([1.3, 0.02, 0.3], [XR - 1.6, F - 0.03, 3.35], plano([0.95, 0.95, 0.9]));
I.tubo(XR - 1.5, 2.5, 3.78); I.tubo(XR + 1.5, 2.5, 3.78);
I.luces(gR, XR, 2.0, 3.4, 12, F);
// la placa colgada a contraluz (frase 12): un negativo con el tubo en el corazón, en el negatoscopio de la derecha
const gPlaca = new THREE.Group(); gR.add(gPlaca); gPlaca.position.set(XR + 2.85, F - 0.15, 2.0);
caja([0.9, 0.06, 1.1], [0, 0.03, 0], plano([1.5, 1.5, 1.4]), [0, 0, 0], gPlaca);
caja([0.8, 0.02, 1.0], [0, -0.01, 0], toon([0.06, 0.09, 0.12], 0.9), [0, 0, 0], gPlaca);
const placaCor = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), plano([0.8, 0.85, 0.9])); placaCor.scale.y = 0.15; placaCor.position.set(0.1, -0.03, -0.1); gPlaca.add(placaCor);
linea([V(-0.38, -0.04, 0.25), V(-0.1, -0.04, 0.22), V(0.05, -0.04, 0.05), V(0.1, -0.04, -0.08)], 0.015, plano([2, 2, 2]), gPlaca)(1);
en(null);

// ============================== PASILLO ==============================
const gP = sala(XP, [0.85, 0.93, 0.88], toon([0.45, 0.65, 0.58], 0.8));
I.puertaY(XP - 1.7, F, [0.92, 0.92, 0.90]);
caja([1.1, 0.02, 0.34], [XP - 1.7, F - 0.12, 2.15], plano([0.95, 0.95, 0.92]));
const cartelCor = rotulo('CARDIOLOGÍA', 0.12, '#b71c1c', XP - 1.7, F - 0.14, 2.15, 1.0);
const cartelUro = rotulo('UROLOGÍA', 0.12, '#1e2a5a', XP - 1.7, F - 0.14, 2.15, 1.0);
caja([1.15, 0.02, 0.32], [XP - 1.7, F - 0.12, 1.7], rojo); const prohib = rotulo('PROHIBIDO', 0.14, '#ffffff', XP - 1.7, F - 0.14, 1.7, 1.0);
// el armario de vidrio con los tubos enrollados y el candado
const AX = XP + 1.2, AY = F - 0.45;
caja([1.6, 0.8, 2.6], [AX, AY + 0.05, 1.3], madera); caja([1.4, 0.05, 2.3], [AX, AY - 0.34, 1.4], liso([0.08, 0.10, 0.12], 0.08, [0.45, 0.62, 0.85], 0.05)); for (const dx of [-0.75, 0.75]) caja([0.1, 0.1, 2.6], [AX + dx, AY - 0.4, 1.3], madera); caja([1.6, 0.1, 0.12], [AX, AY - 0.4, 2.56], madera);
for (const z of [0.7, 1.4, 2.1]) caja([1.4, 0.6, 0.04], [AX, AY, z], maderaC);
const tuboMat = toon([0.95, 0.55, 0.30], 0.7);
for (const [dx, z] of [[-0.4, 0.82], [0.0, 0.82], [0.4, 0.82], [-0.25, 1.52], [0.25, 1.52], [0, 2.22]]) {
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 24).rotateX(Math.PI / 2), tuboMat); r.position.set(AX + dx, AY - 0.5, z + 0.17); r.castShadow = true; gP.add(r);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 20).rotateX(Math.PI / 2), tuboMat); r2.position.set(AX + dx, AY - 0.52, z + 0.17); gP.add(r2); }
cil(0.09, 0.05, [AX + 0.55, AY - 0.44, 1.3], oro, 14).rotation.x = Math.PI / 2;
const candado = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 16, Math.PI), oro); candado.position.set(AX + 0.55, AY - 0.45, 1.39); candado.rotation.x = Math.PI / 2; gP.add(candado);
I.contra('potted_plant_01', XP - 3.1, F); R.poner('wall_clock', [XP - 0.2, F - 0.05, 3.1], 0, { centro: true });
for (const x of [-0.6, 0.0]) R.poner('plastic_monobloc_chair_01', [XP + x - 0.2, 4.9, 0], 0);
R.cuadro([XP + 2.9, F - 0.03, 2.4], 0.6, 0.8); rotulo('SILENCIO', 0.08, '#1e3a8a', XP + 2.9, F - 0.06, 2.6, 0.55);
I.tubo(XP - 1.5, 2.5, 3.78); I.tubo(XP + 1.5, 2.5, 3.78);
I.luces(gP, XP, 2.0, 3.4, 12, F);
const llavero = new THREE.Group(); gP.add(llavero);
{ const a = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 16), oro); a.rotation.x = Math.PI / 2; llavero.add(a);
  for (const dx of [-0.04, 0.03]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.01, 0.12), oro); l.position.set(dx, 0, -0.09); llavero.add(l); } }
en(null);

// ============================== DESPACHO ==============================
const gD = sala(XD, [0.80, 0.70, 0.55], madera);
I.ventanaY(XD + 1.6, F - 0.01, 2.4, 1.3, 1.5);
I.contra('wooden_bookshelf_worn', XD - 2.4, F);
const hd = I.mesa(XD, 3.9, 2.2, 1.0, 0.78, madera);
R.sobre('oficina', [XD - 0.6, 3.9, hd], 0.8, 0, { prob: 1 });
caja([0.6, 0.02, 0.4], [XD + 0.5, 3.8, hd + 0.01], plano([0.96, 0.95, 0.9]));
rotulo('DIRECTOR', 0.11, '#3a2a10', XD, 3.38, hd - 0.15, 0.9); caja([1.0, 0.02, 0.2], [XD, 3.39, hd - 0.15], toon([0.9, 0.8, 0.5], 0.7));
R.cuadro([XD - 0.3, F - 0.03, 2.6], 0.7, 0.9); R.poner('wall_clock', [XD + 0.6, F - 0.05, 3.2], 0, { centro: true });
I.luces(gD, XD, 2.0, 3.4, 12, F);
en(null);

// ============================== QUIRÓFANO ==============================
const gQ = sala(XQ, [0.78, 0.90, 0.92], toon([0.45, 0.68, 0.72], 0.8));
const CMX = XQ - 0.2, CMY = 3.9, CMZ = 1.0;                                  // camilla: 3 m de largo (entra acostada)
caja([3.0, 0.95, 0.14], [CMX, CMY, CMZ - 0.07], blanco); caja([3.1, 1.0, 0.06], [CMX, CMY, CMZ - 0.17], gris);
for (const dx of [-1.35, 1.35]) for (const dy of [-0.35, 0.35]) cil(0.04, CMZ - 0.2, [CMX + dx, CMY + dy, (CMZ - 0.2) / 2], metal, 8);
caja([0.6, 0.85, 0.12], [CMX + 1.15, CMY, CMZ + 0.06], toon([0.85, 0.92, 0.98], 0.8));     // almohada
const correa = caja([0.12, 1.0, 0.06], [CMX + 0.55, CMY - 0.02, CMZ + 0.25], toon([0.45, 0.28, 0.12], 0.7));
// lámpara del quirófano y mesa de instrumentos con el rollo de tubo
cil(0.03, 1.2, [CMX, CMY, 3.2], metal, 8); const lamp = cil(0.55, 0.2, [CMX, CMY, 2.6], gris, 20);
const foco = cil(0.45, 0.02, [CMX, CMY, 2.49], plano([2.0, 2.0, 1.8]), 20); foco.castShadow = false;
const hq = I.mesa(XQ + 2.2, 4.5, 1.1, 0.6, 0.85, metal);
for (let i = 0; i < 3; i++) caja([0.05, 0.25, 0.02], [XQ + 1.9 + i * 0.12, 4.4, hq + 0.01], metal);
const rollo = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 24).rotateX(Math.PI / 2), tuboMat); rollo.position.set(XQ + 2.45, 4.45, hq + 0.04); gQ.add(rollo);
I.contra('drawer_cabinet', XQ - 2.9, F); R.poner('wall_clock', [XQ + 1.0, F - 0.05, 3.1], 0, { centro: true });
I.ventanaY(XQ - 1.4, F - 0.01, 2.6, 1.2, 1.1);
I.luces(gQ, XQ, 2.0, 3.4, 13, F);
const bisturi = caja([0.03, 0.03, 0.22], [0, 0, 0], metal), algodon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), blanco); gQ.add(algodon);
// el tubo colgando del brazo del médico (frases 9-11): se dibuja en cada cuadro desde su mano
const tuboCuelga = new THREE.Mesh(new THREE.BufferGeometry(), tuboMat); tuboCuelga.frustumCulled = false; mundo.add(tuboCuelga);
en(null);

// ============================== AULA ==============================
const gA = sala(XA, [1.0, 0.95, 0.85], madera);
caja([4.0, 0.08, 1.6], [XA - 0.4, F - 0.05, 2.3], madera); caja([3.8, 0.06, 1.45], [XA - 0.4, F - 0.09, 2.3], toon([0.13, 0.27, 0.20], 0.9));
rotulo('Cirugía', 0.2, '#f5f5ee', XA - 1.2, F - 0.13, 2.7, 1.6, 'mano'); rotulo('lección 12', 0.13, '#f5f5ee', XA - 1.2, F - 0.13, 2.35, 1.4, 'mano');
const hA = I.mesa(XA + 0.3, 3.6, 2.0, 0.9, 0.8, madera);
R.sobre('oficina', [XA + 0.8, 3.6, hA], 0.6, 0, { prob: 1 });
const placaMesa = caja([0.45, 0.55, 0.012], [XA - 0.3, 3.5, hA + 0.006], toon([0.08, 0.11, 0.15], 0.85));
for (const x of [-2.8, 2.8]) { I.silla(XA + x, 2.6, Math.PI); }
R.poner('wall_clock', [XA + 2.6, F - 0.05, 3.1], 0, { centro: true }); I.contra('wooden_bookshelf_worn', XA + 2.9, F);
I.puertaY(XA - 3.0, F, [0.55, 0.38, 0.22], 'SALIDA');
for (const x of [-1.8, 1.8]) I.tubo(XA + x, 2.5, 3.78);
I.luces(gA, XA, 2.0, 3.4, 12, F);
const carpaA = carpa(gA); carpaA.position.set(XA + 1.9, 3.6, hA);
en(null);

// ============================== PARED (la analogía del caño) ==============================
const gW = sala(XW, [0.98, 0.92, 0.78], null);
const WX = XW + 0.6, WZ = 1.9;
caja([3.4, 0.05, 1.9], [WX, F - 0.03, WZ], toon([0.45, 0.32, 0.25], 0.85));          // el corte de la pared: ladrillo por dentro
for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) caja([0.5, 0.02, 0.18], [WX - 1.45 + i * 0.58 + (j % 2) * 0.25, F - 0.06, WZ - 0.75 + j * 0.45], toon([0.62, 0.36, 0.25], 0.8));
const enchufe = x => { caja([0.28, 0.06, 0.36], [x, F - 0.05, 0.75], blanco); for (const dz of [-0.06, 0.06]) caja([0.05, 0.02, 0.05], [x, F - 0.09, 0.75 + dz], negro); };
enchufe(WX - 1.5); enchufe(WX + 1.5);
const canoPts = [V(WX - 1.5, F - 0.1, 0.95), V(WX - 1.5, F - 0.1, 2.5), V(WX - 1.2, F - 0.1, 2.75), V(WX + 1.2, F - 0.1, 2.75), V(WX + 1.5, F - 0.1, 2.5), V(WX + 1.5, F - 0.1, 0.95)];
linea(canoPts, 0.07, toon([0.75, 0.78, 0.82], 0.7), gW)(1);
const cableW = linea(canoPts.map(p => V(p.x, p.y - 0.09, p.z)), 0.03, plano([2.0, 1.6, 0.2]), gW);
const lampW = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), plano([0.5, 0.5, 0.45])); lampW.position.set(WX + 1.5, F - 0.25, 0.75); gW.add(lampW);
const brillo = figura(bolaTex, [3.0, 2.6, 1.2], gW);
R.cuadro([XW - 2.6, F - 0.03, 2.4], 0.6, 0.8); I.contra('potted_plant_02', XW - 2.8, F);
I.luces(gW, XW, 2.0, 3.4, 12, F);
en(null);

// ============================== NOBEL ==============================
const gN = sala(XN, [0.45, 0.10, 0.12], null);
caja([7.4, 3.0, 0.5], [XN, F - 1.5, 0.25], madera);                                   // el escenario
for (let i = 0; i < 14; i++) { const x = XN - 3.6 + i * 0.55; const p = cil(0.22, 3.4, [x, F - 0.2, 2.2], toon([0.70, 0.08, 0.10], 0.7), 10); p.rotation.x = Math.PI / 2; p.rotation.set(0, 0, 0); }
caja([5.0, 0.05, 0.75], [XN, F - 0.45, 3.4], toon([0.10, 0.14, 0.35], 0.8)); const banner = rotulo('NOBEL DE MEDICINA', 0.24, '#ffd23a', XN + 0.3, F - 0.48, 3.4, 3.0);
caja([0.9, 0.6, 1.3], [XN + 1.9, F - 1.8, 1.15], madera); cil(0.16, 0.02, [XN + 1.9, F - 2.11, 1.45], oro, 18).rotation.x = Math.PI / 2;
I.luces(gN, XN, 2.0, 3.4, 15, F);
const carpaN = carpa(gN); carpaN.position.set(XN - 0.1, 4.9, 0.5);
const medalla = new THREE.Group(); gN.add(medalla);
{ const d = cil(0.17, 0.03, [0, 0, 0], oro, 20); d.rotation.x = Math.PI / 2; medalla.add(d); const d2 = cil(0.12, 0.035, [0, -0.005, 0], toon([0.9, 0.62, 0.1], 0.6), 20); d2.rotation.x = Math.PI / 2; medalla.add(d2); }
const revista = new THREE.Group(); gN.add(revista);
caja([0.55, 0.02, 0.7], [0, 0, 0], plano([0.95, 0.93, 0.86]), [0, 0, 0], revista); caja([0.35, 0.02, 0.35], [0, -0.012, -0.05], toon([0.08, 0.11, 0.15], 0.85), [0, 0, 0], revista);
{ const t = texto('REVISTA', 0.06, '#b71c1c', { padre: revista, ancho: 0.45 }); t.position.set(0, -0.015, 0.25); }
en(null);

const cajaCarton = caja([0.55, 0.4, 0.38], [0, 0, 0], toon([0.72, 0.52, 0.30], 0.75));

// ============================== personajes ==============================
const M = personaje({ ropa: 'bata', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato' });                      // el médico joven
const Mv = personaje({ ropa: 'bata', sombrero: 'pelo_gris', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });   // el mismo, ya grande
const E = personaje({ ropa: 'vestido', sombrero: 'pelo_rodete_marron', manos: 'mano_clara', calzado: 'zapato' });          // la enfermera
const D = personaje({ ropa: 'traje', sombrero: 'pelo_gris', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' });    // el director
const S = personaje({ ropa: 'traje', sombrero: 'pelo_negro', extras: ['barba_bigote_negra'], manos: 'mano_clara', calzado: 'zapato' });   // el cirujano famoso
const W = personaje({ ropa: 'mameluco', sombrero: 'casco', manos: 'mano', calzado: 'bota' });                              // el electricista
const A1 = personaje({ ropa: 'bata', sombrero: 'pelo_marron', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });
const A2 = personaje({ ropa: 'bata', sombrero: 'pelo_rubio', extras: ['anteojos', 'bigote'], manos: 'mano_clara', calzado: 'zapato' });
const TODOS = [M, Mv, E, D, S, W, A1, A2];
const CRUZA = [[[-0.27, 1.02], [-0.50, 0.78], [-0.12, 0.84]], [[0.27, 1.02], [0.50, 0.78], [0.12, 0.84]]];
const NIEGA = [CRUZA[0], [[0.27, 1.02], [0.52, 1.25], [0.45, 1.7]]];
const MIRA_BRAZO = [[[-0.27, 1.02], [-0.62, 0.95], [-0.30, 1.15]], [[0.27, 1.02], [0.45, 0.85], [0.20, 1.10]]];
const CORTA = [[[-0.27, 1.02], [-0.62, 0.95], [-0.30, 1.05]], [[0.27, 1.02], [0.40, 1.15], [0.05, 1.12]]];
const SOSTIENE = [[[-0.27, 1.02], [-0.55, 0.85], [-0.20, 0.95]], [[0.27, 1.02], [0.55, 0.85], [0.20, 0.95]]];
const LEVANTA = [POSES.quieto[0], [[0.27, 1.02], [0.55, 1.4], [0.5, 1.95]]];
const SENALA_SI = [POSES.quieto[0], [[0.27, 1.02], [0.45, 1.25], [0.2, 1.55]]];   // se señala a sí mismo / al brazo

// ---------- cámara ----------
const cerca = (x, y, z = 2.05, d = 3.4, dx = 0) => ({ pos: [x + dx, y - d, z], look: [x, y, z - 0.35] });
const MX = XR - 0.9, MY = 4.3;                                   // el médico delante de la pantalla
k.shots([
  { t: 0, pos: [XR - 0.2, -0.6, 2.2], look: [XR + 0.2, F, 2.0], des: 0.35 },
  { t: 1.6, pos: [SX - 0.1, 2.0, 2.1], look: [SX, F, 2.1], foco: 3.5, des: 1.2 },
  { t: corT - 0.6, pos: [XR + 0.5, -1.4, 2.2], look: [XR + 0.1, F, 1.9], des: 0.35 },
  { t: c[1], pos: [XP - 1.9, 0.2, 2.0], look: [XP - 1.7, F, 1.9], cut: true, des: 0.4 },
  { t: permT, pos: [XP - 1.7, 2.6, 1.85], look: [XP - 1.7, F, 1.8], foco: 2.9, des: 1.4 },
  { t: c[2], pos: [XD + 0.2, -1.6, 2.15], look: [XD, 4.4, 1.7], cut: true, des: 0.35 },
  { t: niegaT + 0.1, ...cerca(XD, 4.5, 2.1, 3.0), des: 0.6 },
  { t: prohT - 0.1, pos: [XD - 0.4, 0.2, 2.1], look: [XD, 4.4, 1.85], des: 0.5 },
  { t: c[3], pos: [XP - 0.9, -1.6, 2.15], look: [XP - 0.9, F, 1.7], cut: true, des: 0.35 },
  { t: vivaT - 0.2, ...cerca(XP - 0.6, 3.4, 2.05, 3.0), des: 0.6 },
  { t: c[4], ...cerca(XP - 0.6, 3.4, 2.05, 2.4, 0.3), des: 0.7 },
  { t: c[5], pos: [AX - 0.1, 1.0, 1.9], look: [AX, AY, 1.5], cut: false, des: 0.9, foco: 4.6 },
  { t: enfT - 0.15, pos: [XP + 0.6, -0.6, 2.1], look: [XP + 0.6, 4.0, 1.7], des: 0.45 },
  { t: c[6], ...cerca(XP + 0.2, 3.9, 2.05, 3.4), des: 0.5 },
  { t: expT - 0.1, ...cerca(XP + 0.4, 3.9, 2.0, 2.6, 0.2), des: 0.6 },
  { t: c[7], pos: [XQ, -1.4, 2.25], look: [XQ - 0.1, F, 1.4], cut: true, des: 0.35 },
  { t: sujT - 0.1, pos: [CMX + 0.6, 1.2, 1.9], look: [CMX + 0.4, CMY, 1.15], des: 0.8 },
  { t: limT, pos: [CMX - 0.3, 1.6, 1.85], look: [CMX + 0.3, CMY, 1.2], des: 0.8, glide: true },
  { t: c[8], pos: [XQ + 0.3, -2.4, 2.3], look: [XQ + 0.1, F, 1.4], des: 0.3 },
  { t: propT - 0.05, ...cerca(XQ + 1.7, 3.0, 1.95, 2.4), des: 0.8 },
  { t: c[9], pos: [XQ + 1.2, 0.6, 1.8], look: [XQ + 1.5, 3.2, 1.4], des: 0.6 },
  { t: sueltaT - 0.1, pos: [XQ + 0.2, -1.2, 2.15], look: [XQ + 0.3, F, 1.5], des: 0.4 },
  { t: c[10], ...cerca(XQ + 1.0, 3.2, 2.05, 3.2), des: 0.5 },
  { t: bajanT - 0.1, pos: [XR - 0.4, -1.2, 2.2], look: [XR - 0.1, F, 1.9], cut: true, des: 0.35 },
  { t: c[11], pos: [XR + 0.3, 0.4, 2.15], look: [XR + 0.3, F, 2.05], des: 0.5 },
  { t: sigueT, pos: [SX - 0.2, 1.6, 2.15], look: [SX - 0.1, F, 2.15], foco: 3.9, des: 1.2 },
  { t: c[12], pos: [SX + 0.2, 2.3, 2.1], look: [SX + 0.3, F, 2.05], foco: 3.2, des: 1.4, glide: true },
  { t: apT, pos: [XR + 2.85, 3.3, 2.0], look: [XR + 2.85, F, 2.0], foco: 2.2, des: 1.8 },
  { t: c[13], pos: [XA - 0.2, -1.4, 2.2], look: [XA, F, 1.6], cut: true, des: 0.35 },
  { t: echanT - 0.1, ...cerca(XA + 0.9, 4.3, 2.05, 3.2), des: 0.5 },
  { t: cirT - 0.1, pos: [XA + 0.9, 0.3, 2.1], look: [XA + 1.0, 4.0, 1.6], des: 0.5 },
  { t: circoT - 0.1, ...cerca(XA + 1.6, 3.8, 1.9, 2.8, 0.2), des: 0.7 },
  { t: c[14], pos: [XP - 1.3, -0.2, 2.1], look: [XP - 1.6, F, 1.8], cut: true, des: 0.45 },
  { t: espT - 0.2, pos: [XP - 1.7, 2.6, 2.0], look: [XP - 1.7, F, 2.0], foco: 2.9, des: 1.4 },
  { t: c[15], pos: [SX - 0.1, 1.9, 2.1], look: [SX, F, 2.1], foco: 3.6, des: 1.2, cut: true },
  { t: comoT - 0.05, pos: [WX - 0.8, -1.4, 2.05], look: [WX - 0.6, F, 1.7], cut: true, des: 0.4 },
  { t: cableT, pos: [WX - 0.5, -0.9, 2.0], look: [WX - 0.5, F, 1.7], des: 0.45, glide: true },
  { t: c[16], pos: [XN - 0.2, -0.4, 2.15], look: [XN - 0.2, 4.0, 1.8], cut: true, des: 0.45 },
  { t: usanT, ...cerca(XN - 0.4, 3.6, 2.0, 2.6), des: 0.6 },
  { t: c[17], pos: [XN + 0.2, -1.5, 2.2], look: [XN + 0.3, 4.0, 1.9], des: 0.35 },
  { t: nobelT - 0.2, ...cerca(XN + 0.5, 3.6, 2.15, 3.0), des: 0.5 },
  { t: c[18], pos: [XN - 0.3, -0.9, 2.15], look: [XN - 0.1, 4.2, 1.6], des: 0.4 },
  { t: termT + 0.1, ...cerca(XN + 0.1, 4.0, 2.1, 3.9), des: 0.45, glide: true },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('60 CM', 2.5, c[1] - 0.05, 96);
grande('¡EN SU BRAZO!', propT - 0.05, c[9] - 0.05, 80);
grande('NOBEL 1956', nobelT - 0.1, c[18] - 0.05, 90);
tag({ text: 'El director', en: () => D.punto(0, 1.95), off: [-200, -230], from: c[2] + 0.25, to: niegaT - 0.05 });
tag({ text: 'Nunca en una persona viva', en: [XP - 0.6, 3.4, 2.6], off: [0, -420], from: c[3] + 0.3, to: c[4] - 0.1 });
tag({ text: 'Tubos largos', en: [AX, AY - 0.4, 2.4], off: [0, -260], from: guardT - 0.1, to: enfT - 0.2 });
tag({ text: 'La enfermera', en: () => E.punto(0, 1.95), off: [190, -210], from: enfT, to: c[6] - 0.1 });
tag({ text: '“En mí”', en: () => E.punto(0, 1.95), off: [190, -210], from: expT, to: c[7] - 0.1 });
tag({ text: 'Su vena', en: () => M.punto(0, 1.95), off: [-200, -220], from: meteT, to: sueltaT - 0.1 });
tag({ text: 'Rayos X', en: [XR - 1.6, 3.6, 3.2], off: [0, -200], from: bajanT + 0.1, to: c[11] - 0.1 });
tag({ text: 'La punta: en el corazón', en: () => corazon.getWorldPosition(new THREE.Vector3()), off: [0, -330], from: c[12] + 0.15, to: apT - 0.1 });
tag({ text: 'Placa de 1929', en: [XR + 2.85, F - 0.2, 2.6], off: [0, -330], from: apT + 0.1, to: c[13] - 0.1 });
tag({ text: 'Cirujano famoso', en: () => S.punto(0, 1.95), off: [-170, -230], from: cirT, to: circoT - 0.1 });
tag({ text: 'Otra especialidad', en: [XP - 1.7, F - 0.2, 2.6], off: [0, -330], from: dejaT + 0.2, to: c[15] - 0.1 });
tag({ text: 'Vena = camino al corazón', en: () => corazon.getWorldPosition(new THREE.Vector3()), off: [0, -360], from: venasT, to: comoT - 0.1 });
tag({ text: 'Caño = vena', en: [WX, F - 0.2, 2.8], off: [0, -300], from: cableT, to: c[16] - 0.1 });
tag({ text: 'Lo usan', en: () => A1.punto(0, 1.95), off: [170, -230], from: usanT, to: c[17] - 0.1 });

// ---------- sonidos ----------
sfx(0.05, 'hiss', 0.3); sfx(corT - 0.1, 'riser_to', 0.5); sfx(corT, 'clang', 0.5);
sfx(permT, 'thud', 0.5); sfx(niegaT, 'tap', 0.5); sfx(prohT, 'thud', 0.6); sfx(mismoT, 'pop', 0.4);
sfx(guardT, 'clang', 0.4); sfx(condT, 'tap', 0.4); sfx(acuT, 'puff', 0.4); sfx(sujT, 'tap', 0.5);
sfx(propT - 0.1, 'riser_to', 0.6); sfx(propT, 'boom', 0.55); sfx(meteT, 'hiss', 0.35);
for (let i = 0; i < 4; i++) sfx(bajanT + 0.2 + i * 0.35, 'step', 0.35);
sfx(sigueT, 'riser', 0.5); sfx(cor12T - 0.1, 'riser_to', 0.6); sfx(cor12T, 'boom', 0.6);
sfx(echanT, 'thud', 0.6); sfx(circoT, 'pop', 0.45); sfx(dejaT, 'tap', 0.4);
sfx(cableT, 'roll', 0.3); sfx(otroT, 'pop', 0.5); sfx(leenT, 'puff', 0.3); sfx(nobelT, 'riser_to', 0.5); sfx(nobelT + 0.1, 'clang', 0.5);
sfx(termT, 'hiss', 0.45); sfx(nob18T, 'pop', 0.5);
k.destello(corT, 0.4, '#e8ffe8', 0.5); k.destello(cor12T, 0.45, '#e8ffe8', 0.6); k.sacudir(propT, 0.08, 0.5); k.sacudir(echanT, 0.06, 0.4);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
function tuboDesde(h, len, on) { tuboCuelga.visible = on; if (!on) return;
  const pts = [V(h.x, h.y - 0.05, h.z), V(h.x + 0.05, h.y - 0.08, h.z - len * 0.4), V(h.x - 0.05, h.y - 0.08, h.z - len * 0.75), V(h.x + 0.1, h.y - 0.1, h.z - len)];
  tuboCuelga.geometry.dispose(); tuboCuelga.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.025, 6); }

function rayos(t) {
  // el tubo en la pantalla: en el gancho llega al corazón; después crece de nuevo frente a la pantalla
  const u = t < c[10] ? lin(t, 0.15, corT) : t < c[11] ? 0.3 : t < c[13] ? 0.3 + 0.7 * lin(t, frenteT, cor12T) : 1;
  tuboPant(u);
  const late = (t > corT - 0.1 && t < c[1]) || (t > cor12T - 0.1 && t < c[13]) || (t > c[15] && t < comoT);
  corazon.scale.setScalar(1 + (late ? 0.12 * Math.max(0, Math.sin(t * 9)) : 0));
  const placaOn = t > c[12] - 0.2; gPlaca.visible = placaOn;
  if (t < c[2]) {        // gancho: empuja el tubo frente a la pantalla
    M.posar(vivo({ x: MX, y: MY, cara: t > corT ? 'sonrisa' : 'serio', brazos: mezclar(MIRA_BRAZO, CORTA, 0.5 + 0.5 * Math.sin(t * 3)) }, t, 0));
    tuboDesde(manoMundo(M, CORTA), 0.6, true);
  } else if (t < c[13]) {
    if (t < frenteT - 0.2) { M.posar(vivo({ ...camina(t, bajanT, frenteT - 0.2, MX - 2.0, MX, MY), cara: 'serio', brazos: MIRA_BRAZO }, t, 0));
      E.posar(vivo({ ...camina(t, bajanT + 0.3, frenteT, MX - 3.0, MX - 1.3, MY + 0.3), cara: 'sorpresa' }, t, 1)); }
    else { M.posar(vivo({ x: MX, y: MY, cara: t > cor12T ? 'feliz' : 'serio', brazos: t > cor12T ? mezclar(CORTA, LEVANTA, prog(t, cor12T, cor12T + 0.3)) : CORTA, alto: hop(t, cor12T, 0.12, 0.35) }, t, 0));
      E.posar(vivo({ x: MX - 1.3, y: MY + 0.3, cara: t > cor12T ? 'sorpresa' : 'neutro', brazos: t > cor12T ? TAPA : 'quieto' }, t, 1)); }
    tuboDesde(manoMundo(M, CORTA), 0.6, t < cor12T);
  } else { M.posar(vivo({ x: MX, y: MY, cara: 'normal', brazos: 'senala' }, t, 0)); }
}

function pasillo(t) {
  const uro = t > dejaT + 0.3; cartelCor.visible = !uro; cartelUro.visible = uro;
  const s = uro ? 1 : 1; cartelUro.scale.setScalar(s);
  llavero.visible = false;
  if (t < c[3]) { /* frase 1: la puerta prohibida, vacía */ }
  else if (t < c[5]) {        // sale del despacho mirándose el brazo
    M.posar(vivo({ ...camina(t, c[3], c[3] + 1.3, XP - 1.7, XP - 0.6, 3.4), cara: t > mismoT - 0.3 ? 'canchero' : 'serio', brazos: t > c[4] ? mezclar(POSES.quieto, MIRA_BRAZO, prog(t, c[4], c[4] + 0.4)) : 'quieto' }, t, 0));
  } else if (t < c[7]) {      // el armario y la enfermera con el llavero
    const acepta = t > c[6];
    M.posar(vivo({ x: XP - 0.55, y: 3.9, cara: acepta ? (t > expT ? 'sorpresa' : 'sonrisa') : 'canchero', brazos: acepta && t < expT ? SENALA_SI : 'quieto', alto: hop(t, condT, 0.06, 0.3) }, t, 0));
    const br = acepta ? (t > expT ? SENALA_SI : 'jarras') : mezclar(POSES.quieto, LEVANTA, prog(t, enfT, enfT + 0.3) * 0.6);
    E.posar(vivo({ x: t < enfT - 0.3 ? XP + 3.4 : lerp(XP + 2.4, XP + 0.75, prog(t, enfT - 0.3, enfT + 0.4)), y: 3.7, cara: acepta ? 'serio' : 'normal', brazos: br, ladeo: acepta ? 6 * Math.sin(t * 4) : 0 }, t, 1));
    if (!acepta) { const h = manoMundo(E, br); llavero.visible = t > enfT; llavero.position.set(h.x, h.y - 0.05, h.z - 0.05); llavero.rotation.z = 0.4 * Math.sin(t * 6); }
  } else if (t >= c[14] && t < c[15]) {     // cambia de especialidad: guarda el corazón y se va
    M.posar(vivo({ ...camina(t, c[14] - 0.2, dejaT, XP - 3.0, XP - 0.7, 3.8), cara: t > espT ? 'neutro' : 'triste', brazos: SOSTIENE }, t, 0));
    const h = manoMundo(M, SOSTIENE); cajaCarton.position.set(h.x - 0.2, h.y - 0.1, h.z - 0.1); cajaCarton.visible = true;
  }
}

function despacho(t) {
  const no = t > niegaT;
  D.posar(vivo({ x: XD, y: 4.5, cara: no ? 'enojado' : 'serio', brazos: no ? NIEGA : CRUZA, ladeo: no ? 9 * Math.sin(t * 8) : 0, alto: hop(t, prohT, 0.1, 0.3), aplastar: settle(t, prohT + 0.1, 0.12) }, t, 2));
  M.posar(vivo({ x: XD - 1.5, y: 3.3, cara: t > prohT ? 'triste' : 'normal', brazos: t < niegaT ? habla(t) : 'quieto' }, t, 0));
}

function quirofano(t) {
  // enfermera: acostada en la camilla (rotada en el plano de la pantalla), sujeta con la correa
  const suelta = t > sueltaT;
  correa.visible = t > sujT - 0.1 && !suelta;
  if (!suelta) { E.posar({ x: CMX - 1.15, y: CMY, alto: CMZ + 0.32, cara: t > propT ? 'sorpresa' : 'normal', brazos: 'quieto', t }); E.raiz.rotation.y = rad(90); }
  else { E.posar(vivo({ x: CMX + 0.4, y: CMY - 0.4, cara: 'sorpresa', brazos: ARRIBA, alto: hop(t, sueltaT, 0.2, 0.4) }, t, 1)); E.raiz.rotation.y = 0; }
  bisturi.visible = false; algodon.visible = false;
  if (t < c[8]) {             // la acuesta, la sujeta, le limpia el brazo
    const br = t > limT ? mezclar(ACERCA, SOSTIENE, 0.5 + 0.5 * Math.sin(t * 7)) : t > sujT ? ACERCA : 'quieto';
    M.posar(vivo({ x: CMX + 0.4, y: CMY - 0.9, cara: 'canchero', brazos: br }, t, 0));
    if (t > limT) { const h = manoMundo(M, br); algodon.visible = true; algodon.position.set(h.x, h.y - 0.05, h.z); }
  } else {                    // de espaldas a ella: el corte en su propio brazo
    const br = t < meteT ? CORTA : mezclar(CORTA, MIRA_BRAZO, prog(t, meteT, meteT + 0.3));
    M.posar(vivo({ x: XQ + 1.7, y: 3.2, cara: t > meteT ? 'serio' : 'canchero', brazos: br, inclina: 4 }, t, 0));
    const h = manoMundo(M, CORTA);
    if (t < meteT) { bisturi.visible = true; bisturi.position.set(h.x, h.y - 0.06, h.z + 0.1); bisturi.rotation.y = 0.6; }
    tuboDesde(manoMundo(M, br), 0.3 + 0.4 * prog(t, meteT, meteT + 1.0), t > meteT);
  }
  rollo.scale.setScalar(t > meteT ? 0.7 : 1);
}

function aula(t) {
  const echa = t > echanT - 0.1;
  placaMesa.visible = true;
  S.posar(vivo({ x: XA + 1.0, y: 4.3, cara: echa ? 'enojado' : 'serio', brazos: echa ? SENALA_IZQ : CRUZA, alto: hop(t, echanT, 0.08, 0.3), aplastar: settle(t, echanT, 0.1) }, t, 2));
  if (t < echanT + 0.8) M.posar(vivo({ x: XA - 1.0, y: 3.4, cara: echa ? 'triste' : 'sonrisa', brazos: echa ? 'quieto' : 'saludo' }, t, 0));
  else { M.posar(vivo({ ...camina(t, echanT + 0.8, echanT + 2.6, XA - 1.0, XA - 3.0, 3.6), cara: 'triste', brazos: SOSTIENE }, t, 0));
    const h = manoMundo(M, SOSTIENE); cajaCarton.visible = true; cajaCarton.position.set(h.x - 0.2, h.y - 0.1, h.z - 0.1); }
  const kc = popIn(t, circoT - 0.1, END + 9, 0.35); carpaA.visible = kc > 0.01; carpaA.scale.setScalar(Math.max(kc, 0.001) * 0.9);
  carpaA.rotation.z = 0.15 * Math.sin(t * 3);
}

function pared(t) {
  const u = lin(t, comoT + 0.1, otroT); cableW(u);
  W.posar(vivo({ x: WX - 2.15, y: 4.1, cara: u >= 1 ? 'feliz' : 'serio', brazos: u >= 1 ? ARRIBA : mezclar(ACERCA, SOSTIENE, 0.5 + 0.5 * Math.sin(t * 6)) }, t, 3));
  const prende = prog(t, otroT, otroT + 0.15); lampW.material.color.setRGB(0.5 + 2.5 * prende, 0.5 + 2.2 * prende, 0.45 + 0.6 * prende);
  ver(brillo, prende > 0.05, WX + 1.5, F - 0.3, 0.75, 0.22 * prende);
}

function nobel(t) {
  revista.visible = false; medalla.visible = false; banner.visible = t < nobelT - 0.3 || t > c[18] + 0.1;
  if (t < c[17]) {            // los dos médicos leen la revista
    A1.posar(vivo({ x: XN - 1.0, y: 3.6, cara: t > usanT ? 'sorpresa' : 'neutro', brazos: SOSTIENE }, t, 4));
    A2.posar(vivo({ x: XN + 0.2, y: 3.6, cara: t > usanT ? 'feliz' : 'neutro', brazos: t > usanT ? 'senala' : 'quieto' }, t, 5));
    const h = manoMundo(A1, SOSTIENE); revista.visible = true; revista.position.set(h.x - 0.2, h.y - 0.1, h.z + 0.15);
  } else {                    // los tres en el escenario; él con la medalla
    const sube = t > nobelT - 0.1;
    const br = sube ? mezclar(SOSTIENE, LEVANTA, prog(t, nobelT - 0.1, nobelT + 0.3)) : SOSTIENE;
    Mv.posar(vivo({ x: XN + 0.5, y: 3.6, alto: 0.5 + hop(t, nobelT, 0.12, 0.35), cara: t > termT ? 'canchero' : 'feliz', brazos: br }, t, 0));
    A1.posar(vivo({ x: XN - 0.7, y: 3.8, alto: 0.5, cara: 'feliz', brazos: 'saludo' }, t, 4));
    A2.posar(vivo({ x: XN + 1.7, y: 3.8, alto: 0.5, cara: 'feliz', brazos: 'saludo' }, t, 5));
    const h = manoMundo(Mv, br); medalla.visible = true; medalla.position.set(h.x, h.y - 0.08, h.z - 0.12);
  }
  // la carpa del circo detrás: aparece en la última frase y se desinfla
  const on = t > c[18] - 0.2, kd = prog(t, termT - 0.1, termT + 0.6);
  carpaN.visible = on; const kp = popIn(t, c[18] - 0.2, END + 9, 0.3) * 1.4; carpaN.scale.set(Math.max(kp, 0.001) * (1 + 0.25 * kd), Math.max(kp, 0.001), Math.max(kp, 0.001) * Math.max(0.05, 1 - 0.92 * kd));
}

const SETS = [[XR, rayos], [XP, pasillo], [XD, despacho], [XQ, quirofano], [XA, aula], [XW, pared], [XN, nobel]];
k.run(t => {
  const x = camera.position.x;
  TODOS.forEach(p => { p.posar(oculto); p.raiz.rotation.y = 0; }); tuboCuelga.visible = false; cajaCarton.visible = false;
  for (const [X, g] of grupos) g.visible = Math.abs(x - X) < 30;
  for (const [X, f] of SETS) if (Math.abs(x - X) < 30) f(t);
});
