// "Encontraron una goleta VACÍA en la arena… y once hombres se esfumaron" (misterios). Look fondo 3D + personajes 2D.
// Coordenadas de Blender: x derecha, y hacia el fondo, z arriba. Decorados, lado a lado en x:
//   PLAYA (0): Cabo Hatteras, la goleta Carroll A. Deering encallada (velas puestas), la orilla. En x = +24 la orilla donde
//              buscan a los once; en x = -26 la playa del pescador y la botella. El faro de Hatteras a lo lejos.
//   CUBIERTA (60): la cubierta de la goleta navegando (días antes): el marinero del megáfono, la popa con el timón, los
//              pescantes vacíos de los botes.
//   BUQUE FARO (120): la cubierta roja del buque faro de Cape Lookout; el guardián escucha; la goleta pasa a lo lejos.
//   CAMAROTE (180): la cocina y el camarote: escritorio sin bitácora, marcas de los instrumentos, mesa servida, estufa.
//   OFICINA (240): la investigación de 1921: pizarrón con las hipótesis, bandera, el expediente "CERRADO".
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, relleno, back, popIn, hop, settle, vivo, camina, ARRIBA, TAPA, ENCOGE, SOPLA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';

const k = await montar('deering');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(21), entre = (a, b) => a + (b - a) * azar();
const DX = 60, FX = 120, CX = 180, OX = 240;

// ---------- tiempos ----------
const T = {
  velas: at('velas'), nadie1: at('nadie'), once1: at('once'), esf: at('esfumaron'), nadie2: at('nadie', c[1]),
  antes: at('antes', c[2]), guarda: at('guardafaro', c[2]), mega: at('megafono', c[2]), anclas: at('anclas', c[2]),
  algo: at('algo', c[3]), ofic: at('oficial', c[3]), tripu: at('tripulacion', c[3]), popa: at('popa', c[3]),
  guardac: at('guardacostas', c[4]), suben: at('suben', c[4]), nadie3: at('nadie', c[4]), faltan: at('faltan', c[4]), botes: at('botes', c[4]),
  bitac: at('bitacora', c[4]), instr: at('instrumentos', c[4]),
  raro: at('raro', c[5]), cocina: at('cocina', c[5]), comida: at('comida', c[5]), sentar: at('sentarse', c[5]),
  jamas: at('jamas', c[6]), rastro: at('rastro', c[6]), uno: at('uno', c[6]),
  gob: at('gobierno', c[7]), pirat: at('piratas', c[7]), motin: at('motin', c[7]), huracan: at('huracan', c[7]), contra: at('contrabandistas', c[7]),
  botella: at('botella', c[8]), mensaje: at('mensaje', c[8]), capt: at('capturaron', c[8]), pesc: at('pescador', c[8]), falsif: at('falsificado', c[8]),
  nada: at('nada', c[9]), probar: at('probar', c[9]), caso: at('caso', c[9]), cerro: at('cerro', c[9]),
  barco: at('barco', c[10]), pregunta: at('pregunta', c[10]), fueron: at('fueron', c[10]),
};
const VANISH = Array.from({ length: 11 }, (_, i) => T.esf - 0.05 + 0.12 * i);
const CREW_GONE = c[4] + 0.12;

// ---------- materiales ----------
const [arena, tablas, tablasOsc, revoque, ladrillo] = await Promise.all([
  L.pbr('beige_wall_001', 0.45, [2.1, 1.75, 1.2]), L.pbr('brown_planks_05', 0.45, [1.25, 1.1, 0.95]), L.pbr('brown_planks_05', 0.4, [0.85, 0.72, 0.62]),
  L.pbr('beige_wall_001', 0.3, [1.9, 1.75, 1.45]), L.pbr('brick_wall_001', 0.3, [1.4, 1.25, 1.15])]);
const marco = liso([0.12, 0.11, 0.11], 0.5), vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25);
const agua = toon([0.10, 0.44, 0.64], 0.9), aguaLejos = toon([0.07, 0.34, 0.55], 0.9), orillaMoj = toon([0.66, 0.55, 0.38], 0.85), espumaM = toon([0.97, 0.98, 1.0], 0.92);
const casco = toon([0.13, 0.14, 0.17], 0.7), rojo = toon([0.72, 0.16, 0.12], 0.72), blanco = toon([0.95, 0.94, 0.90], 0.82), crema = toon([0.96, 0.92, 0.80], 0.86);
const madera = toon([0.62, 0.42, 0.24], 0.72), maderaOsc = toon([0.36, 0.23, 0.13], 0.72), mastil = toon([0.55, 0.38, 0.22], 0.7), negro = toon([0.08, 0.08, 0.10], 0.7);
const bronce = toon([0.86, 0.64, 0.26], 0.7), gris = toon([0.56, 0.58, 0.62], 0.72), arenaT = toon([0.88, 0.74, 0.50], 0.75), alga = toon([0.30, 0.40, 0.16], 0.75);
const verdeB = toon([0.30, 0.62, 0.42], 0.8), comidaM = toon([0.86, 0.52, 0.22], 0.75), panM = toon([0.92, 0.70, 0.36], 0.75), papelM = toon([0.97, 0.94, 0.84], 0.9);
const vela = toon([0.97, 0.94, 0.84], 0.84); vela.side = THREE.DoubleSide;
await L.cargarPiezas();
const R = await relleno(L, ['oficina', 'taller'], 7);
const I = kitInterior(L, R);
const fx = efectos(L), { lienzo, bolaTex, aroTex, cruzTex, figura, ver, manoMundo } = fx;
const tope = id => (L.medida(id).max.y - L.medida(id).min.y) * R.escalaDe(id);

// sprites: signos de pregunta y de exclamación, el ancla tachada
const signoTex = s => lienzo(128, 160, g => { g.font = '800 150px Montserrat'; g.textAlign = 'center'; g.lineJoin = 'round';
  g.lineWidth = 16; g.strokeStyle = '#1e1428'; g.strokeText(s, 64, 138); g.fillStyle = '#ffd23a'; g.fillText(s, 64, 138); });
const qTex = signoTex('?'), exTex = signoTex('!');
const anclaTex = lienzo(256, 256, g => { g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [w, col] of [[30, '#1e1428'], [16, '#5a6f86']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath();
    g.arc(128, 58, 22, 0, 7); g.moveTo(128, 80); g.lineTo(128, 212); g.moveTo(88, 108); g.lineTo(168, 108);
    g.moveTo(52, 160); g.quadraticCurveTo(70, 222, 128, 214); g.quadraticCurveTo(186, 222, 204, 160); g.stroke(); }
  for (const [w, col] of [[34, '#1e1428'], [18, '#e5352b']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(40, 40); g.lineTo(216, 216); g.moveTo(216, 40); g.lineTo(40, 216); g.stroke(); } });
const Q = Array.from({ length: 6 }, () => figura(qTex)), EX = Array.from({ length: 3 }, () => figura(exTex));
const anclaS = figura(anclaTex);
const PUFF = Array.from({ length: 14 }, () => Array.from({ length: 3 }, () => figura(bolaTex, [0.86, 0.86, 0.9])));
const ONDAS = Array.from({ length: 3 }, () => figura(aroTex));
const VAPOR = Array.from({ length: 8 }, () => figura(bolaTex, [0.95, 0.95, 0.97]));
const planoTex = (tex, w, h, padre, loc, rotZ = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(Math.PI / 2),
  new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.92, 0.92, 0.92), transparent: true, side: THREE.DoubleSide }));
  m.position.set(...loc); m.rotation.z = rotZ; padre.add(m); return m; };

// ---------- la goleta (local: largo en x, la proa a +x, el costado de babor mira a -y) ----------
const LH = 30, AN = 6, AL = 6;
function cascoGeo(esc = 1, alto = AL, z0 = 0) {
  const s = new THREE.Shape(), a = AN / 2 * esc, l = LH / 2 * esc;
  s.moveTo(-l, -a); s.lineTo(l - 6, -a); s.quadraticCurveTo(l - 1, -a, l + 2.6, 0); s.quadraticCurveTo(l - 1, a, l - 6, a); s.lineTo(-l, a);
  s.quadraticCurveTo(-l - 1.6, a, -l - 1.6, 0); s.quadraticCurveTo(-l - 1.6, -a, -l, -a);
  return new THREE.ExtrudeGeometry(s, { depth: alto, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, z0);
}
const malla = (geo, mat, padre) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; padre.add(m); return m; };
const velasGoleta = [];
function goleta(padre, nombre = true) {
  const g = new THREE.Group(); padre.add(g); en(g);
  malla(cascoGeo(), casco, g); malla(cascoGeo(1.004, 0.9, 0), rojo, g); malla(cascoGeo(1.006, 0.45, AL - 0.55), blanco, g);
  malla(cascoGeo(0.97, 0.12, AL - 0.05), madera, g);                                                 // cubierta
  for (const s of [-1, 1]) caja([LH - 7, 0.16, 1.0], [-1.2, s * (AN / 2 - 0.1), AL + 0.5], blanco);     // borda
  for (const s of [-1, 1]) for (let x = -14; x <= 10; x += 2) caja([0.12, 0.2, 1.0], [x, s * (AN / 2 - 0.1), AL + 0.5], maderaOsc);
  if (nombre) { const n = texto('CARROLL A. DEERING', 0.55, '#f2ead6', { ancho: 9, padre: g }); n.position.set(-6.5, -AN / 2 - 0.04, AL - 1.6); }
  // casillas: la de popa y la de proa
  caja([5.0, 3.4, 2.1], [-10.5, 0.4, AL + 1.05], blanco); caja([5.4, 3.8, 0.2], [-10.5, 0.4, AL + 2.2], maderaOsc);
  for (const x of [-12, -9]) { const v = cil(0.22, 0.06, [x, -1.32, AL + 1.3], vidrio, 14); v.rotation.x = Math.PI / 2; const r = cil(0.27, 0.05, [x, -1.3, AL + 1.3], bronce, 14); r.rotation.x = Math.PI / 2; }
  caja([3.2, 2.8, 1.6], [6.5, 0.3, AL + 0.8], blanco); caja([3.5, 3.1, 0.18], [6.5, 0.3, AL + 1.7], maderaOsc);
  // cinco palos con sus velas cangrejas y escandalosas (no rectangulares: el pico sube hacia atrás)
  const PALOS = [-9, -4.5, 0, 4.5, 9];
  PALOS.forEach((mx, i) => {
    cil(0.2, 17, [mx, 0, AL + 8.5], mastil, 12); cil(0.11, 6, [mx, 0, AL + 19.5], mastil, 10);
    const b = cil(0.09, 4.4, [mx - 2.2, 0, AL + 1.5], mastil, 8); b.rotation.y = Math.PI / 2;
    const s = new THREE.Shape(); s.moveTo(-0.15, 1.6); s.lineTo(-4.3, 1.55); s.lineTo(-4.0, 12.6); s.lineTo(-0.15, 11.0); s.closePath();
    const m = malla(new THREE.ShapeGeometry(s).rotateX(Math.PI / 2), vela, g); m.position.set(mx, 0.12, AL); velasGoleta.push(m);
    const s2 = new THREE.Shape(); s2.moveTo(-0.15, 11.3); s2.lineTo(-3.7, 12.7); s2.lineTo(-0.15, 18.5); s2.closePath();
    const m2 = malla(new THREE.ShapeGeometry(s2).rotateX(Math.PI / 2), vela, g); m2.position.set(mx, 0.12, AL); velasGoleta.push(m2);
    const gb = cil(0.07, 4.3, [mx - 2.0, 0, AL + 11.9], mastil, 8); gb.rotation.y = Math.PI / 2 - 0.4;
    for (const sy of [-1, 1]) cable([mx, 0, AL + 16.5], [mx + 0.4, sy * (AN / 2 - 0.15), AL + 0.9], 0.05, 0.02);
    if (i < 4) cable([mx, 0, AL + 16.8], [PALOS[i + 1], 0, AL + 16.8], 0.15, 0.02);
  });
  // bauprés y foques
  const bp = cil(0.13, 7, [LH / 2 + 3.6, 0, AL + 0.9], mastil, 10); bp.rotation.y = Math.PI / 2 - 0.18;
  for (const [x0, x1, top] of [[LH / 2 + 6.6, 9.4, 15.0], [LH / 2 + 4.0, 9.4, 11.5]]) {
    const s = new THREE.Shape(); s.moveTo(x0, 1.4); s.lineTo(9.8, 1.6); s.lineTo(9.6, top); s.closePath();
    const m = malla(new THREE.ShapeGeometry(s).rotateX(Math.PI / 2), vela, g); m.position.set(0, 0.0, AL); velasGoleta.push(m);
    cable([x0, 0, AL + 1.4], [9.2, 0, AL + top + 0.2], 0.05, 0.02);
  }
  cable([-LH / 2 - 1.2, 0, AL + 1.2], [-9, 0, AL + 16.6], 0.1, 0.02);
  // la escala de gato que cuelga por el costado (nadie la usó)
  for (const dx of [-0.32, 0.32]) cable([1.5 + dx, -AN / 2 - 0.06, AL + 0.9], [1.5 + dx, -AN / 2 - 0.12, 1.4], 0.02, 0.025);
  for (let z = 1.6; z < AL + 0.6; z += 0.5) caja([0.7, 0.07, 0.06], [1.5, -AN / 2 - 0.1, z], madera);
  // los pescantes de popa, sin bote
  for (const x of [-13.2, -11.2]) { caja([0.12, 0.12, 1.8], [x, -AN / 2 - 0.05, AL + 1.0], negro); caja([0.12, 0.7, 0.12], [x, -AN / 2 - 0.35, AL + 1.9], negro); }
  en(padre);
  return g;
}

// ============================== PLAYA ==============================
const gP = en(new THREE.Group()); mundo.add(gP);
const WZ = 0.03, OR = 8.0;                          // nivel del agua, línea de la orilla
caja([260, 90, 0.2], [0, OR - 45, -0.1], arena);
caja([260, 2.2, 0.02], [0, OR - 0.9, 0.006], orillaMoj).receiveShadow = true;
caja([400, 60, 0.1], [0, OR + 30, WZ - 0.05], agua); caja([900, 500, 0.1], [0, OR + 300, WZ - 0.07], aguaLejos);
caja([30, 60, 0.2], [62, OR + 22, -0.06], arena);                                                    // la punta de arena del faro
const OLAS = [];
for (let i = 0; i < 5; i++) { const gO = new THREE.Group(); gP.add(gO); en(gO);
  for (let j = 0; j < 7; j++) caja([entre(5, 12), 0.35, 0.06], [-60 + j * 18 + entre(-3, 3), 0, WZ + 0.04], espumaM);
  en(gP); OLAS.push({ g: gO, f: i / 5 }); }
// la goleta encallada
const SHX = 0, SHY = 14, SHZ = -1.2, SHR = rad(-5);
const gShip = goleta(gP); gShip.position.set(SHX, SHY, SHZ); gShip.rotation.z = SHR;
const enBarco = (lx, ly) => [SHX + lx * Math.cos(SHR) - ly * Math.sin(SHR), SHY + lx * Math.sin(SHR) + ly * Math.cos(SHR)];
const DECKZ = SHZ + AL;
for (const [lx, sx, sy] of [[-8, 9, 1.6], [4, 11, 1.8], [14, 6, 1.5], [-16, 5, 1.4]]) { const [x, y] = enBarco(lx, -AN / 2); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), arenaT);
  m.position.set(x, y - 0.4, -0.25); m.scale.set(sx, sy, 0.75); m.receiveShadow = true; gP.add(m); }
// lo que el mar dejó en la arena: maderas, algas, un cajón, conchas
const restos = [[-6.5, 4.5, 0.5], [7.5, 5.2, -0.4], [19, 3.5, 0.8], [28, 5.6, 0.2], [-19, 4.2, -0.6], [-31, 5.8, 0.3], [-22, 1.2, 1.2]];
for (const [x, y, r] of restos) { const m = cil(0.14, entre(1.6, 2.6), [x, y, 0.1], maderaOsc, 8); m.rotation.y = Math.PI / 2; m.rotation.z = r; }
for (let i = 0; i < 40; i++) { const m = caja([entre(0.3, 0.8), entre(0.05, 0.12), 0.03], [entre(-40, 40), OR - entre(0.3, 1.6), 0.02], alga, [0, 0, entre(-0.6, 0.6)]); m.castShadow = false; }
traer('wooden_crate_01', [11.5, 6.0, 0.0], 0.7); traer('Barrel_01', [-9.5, 6.3, 0.0], 1.3); traer('Barrel_01', [26.5, 6.6, 0.0], 0.3);
traer('wooden_crate_01', [-29.5, 3.0, 0.0], 0.2); traer('wooden_bucket_01', [-28.6, 2.2, 0.0], 0.5);
R.suelo([-45, -10, 45, OR - 1.8], { densidad: 0.5, hojas: 1.0, papeles: 0, piedras: 1.2, colores: [[0.95, 0.90, 0.82], [0.90, 0.72, 0.62], [0.80, 0.78, 0.70], [0.42, 0.48, 0.22]] });
// el faro de Hatteras a lo lejos (franjas en espiral) y su casita
const gFaro = new THREE.Group(); gFaro.position.set(62, 40, 0); gP.add(gFaro); en(gFaro);
for (let i = 0; i < 10; i++) { const m = cil(2.0 - i * 0.07, 3.2, [0, 0, 1.6 + i * 3.2], i % 2 ? negro : blanco, 24); m.rotation.z = i * 0.5; }
caja([5, 5, 0.6], [0, 0, 0.3], ladrillo); cil(1.6, 2.2, [0, 0, 33.2], negro, 16); cil(1.1, 1.6, [0, 0, 33.4], plano([1.0, 0.92, 0.6]), 16);
caja([6, 4, 3.2], [-6, -3, 1.6], blanco); caja([6.4, 4.4, 0.3], [-6, -3, 3.3], rojo);
en(gP);
// el bote del pescador, dado vuelta en la arena
caja([3.4, 1.3, 0.55], [-30.5, 6.0, 0.3], toon([0.25, 0.42, 0.62], 0.72), [0, 0, rad(18)]); caja([3.5, 1.4, 0.12], [-30.5, 6.0, 0.6], blanco, [0, 0, rad(18)]);
const caña = cil(0.025, 3.4, [-27.6, 4.6, 1.2], maderaOsc, 6); caña.rotation.x = 0.9;
// la botella

const BOT = { x: -24.7, y: 3.5 };
const gBot = new THREE.Group(); gP.add(gBot); gBot.position.set(BOT.x, BOT.y, 0.12); gBot.rotation.z = 1.25; en(gBot);
{ const prof = [[0.001, 0], [0.11, 0], [0.12, 0.04], [0.12, 0.26], [0.07, 0.36], [0.04, 0.42], [0.04, 0.5], [0.001, 0.5]].map(p => new THREE.Vector2(p[0], p[1]));
  const b = new THREE.Mesh(new THREE.LatheGeometry(prof, 18), verdeB); b.castShadow = true; gBot.add(b);
  caja([0.05, 0.22, 0.05], [0, 0.18, 0], papelM); }
en(gP);
const notaG = new THREE.Group(); mundo.add(notaG); en(notaG);
caja([0.5, 0.02, 0.36], [0, 0, 0], papelM); { const t = texto('NOS CAPTURARON', 0.06, '#3a2a1a', { familia: 'mano', ancho: 0.44, padre: notaG }); t.position.set(0, -0.015, 0.05); }
for (let i = 0; i < 3; i++) caja([0.38 - i * 0.06, 0.025, 0.012], [-0.02, -0.012, -0.05 - i * 0.05], toon([0.4, 0.3, 0.2], 0.8));
en(null);

// ============================== CUBIERTA (navegando) ==============================
const gD = en(new THREE.Group()); mundo.add(gD);
caja([600, 600, 0.1], [DX, 200, -3.4], agua);
caja([11, 18, 0.2], [DX, 1.5, -0.1], tablas);
for (const s of [-1, 1]) { caja([0.3, 18, 1.1], [DX + s * 5.6, 1.5, 0.55], maderaOsc); caja([0.45, 18.2, 0.14], [DX + s * 5.6, 1.5, 1.15], blanco); caja([0.3, 18, 3.5], [DX + s * 5.6, 1.5, -1.8], casco); }
// la casilla de popa (la pared del fondo): puerta, ojos de buey, salvavidas, campana
caja([11, 3.5, 3.6], [DX, 7.6, 1.8], blanco); caja([11.6, 4.0, 0.25], [DX, 7.6, 3.7], maderaOsc); caja([11.2, 0.12, 0.2], [DX, 5.8, 0.1], maderaOsc);
caja([1.25, 0.1, 2.6], [DX + 0.9, 5.82, 1.3], maderaOsc); caja([1.45, 0.08, 2.8], [DX + 0.9, 5.84, 1.4], madera); cil(0.05, 0.08, [DX + 1.35, 5.76, 1.25], bronce, 10);
for (const x of [DX - 2.6, DX - 1.0, DX + 3.0, DX + 4.4]) { const v = cil(0.3, 0.08, [x, 5.82, 2.2], vidrio, 16); v.rotation.x = Math.PI / 2; const r = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.06, 8, 20).rotateX(Math.PI / 2), bronce); r.position.set(x, 5.8, 2.2); gD.add(r); }
{ const sv = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 10, 24).rotateX(Math.PI / 2), toon([0.92, 0.38, 0.18], 0.75)); sv.position.set(DX - 3.9, 5.75, 1.9); sv.castShadow = true; gD.add(sv);
  for (let i = 0; i < 4; i++) caja([0.2, 0.05, 0.3], [DX - 3.9 + 0.42 * Math.cos(i * Math.PI / 2 + 0.78), 5.7, 1.9 + 0.42 * Math.sin(i * Math.PI / 2 + 0.78)], blanco, [0, -(i * Math.PI / 2 + 0.78), 0]);
  const n = texto('CARROLL A. DEERING', 0.13, '#1e1428', { ancho: 2.0 }); n.position.set(DX - 3.9, 5.72, 1.25); }
cil(0.05, 1.0, [DX + 2.3, 5.7, 2.9], bronce, 8); { const camp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.3, 14).rotateX(Math.PI / 2), bronce); camp.position.set(DX + 2.3, 5.55, 2.55); gD.add(camp); }
// el timón de popa
const TIM = [DX - 1.6, 4.4];
caja([0.4, 0.4, 1.1], [TIM[0], TIM[1] + 0.4, 0.55], maderaOsc);
const timon = new THREE.Group(); timon.position.set(TIM[0], TIM[1] + 0.15, 1.35); gD.add(timon);
{ const ar = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 26).rotateX(Math.PI / 2), madera); ar.castShadow = true; timon.add(ar);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.35), madera); m.rotation.y = a; timon.add(m); } }
// palos, botavaras y velas
cil(0.24, 20, [DX - 3.4, 1.0, 10], mastil, 12); cil(0.24, 20, [DX + 3.6, 11.5, 10], mastil, 12);
{ const b = cil(0.11, 6.5, [DX - 3.4, 4.2, 3.4], mastil, 8); b.rotation.x = Math.PI / 2; }
{ const s = new THREE.Shape(); s.moveTo(0, 3.4); s.lineTo(6.4, 3.35); s.lineTo(6.0, 13); s.lineTo(0, 11); s.closePath();
  const m = malla(new THREE.ShapeGeometry(s).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), vela, gD); m.position.set(DX - 3.3, 1.1, 0); }
for (const [a, b] of [[[DX - 3.4, 1.0, 16], [DX - 5.4, -1, 1.2]], [[DX - 3.4, 1.0, 16], [DX - 5.4, 3, 1.2]], [[DX + 3.6, 11.5, 16], [DX + 5.4, 6, 1.2]], [[DX - 3.4, 1.0, 17], [DX + 3.6, 11.5, 17]]]) cable(a, b, 0.1, 0.022);
// pescantes de los botes (vacíos): atrás a la derecha, con los cabos sueltos
const PES = [DX + 4.0, 4.8];
caja([2.6, 1.0, 0.25], [PES[0], PES[1], 0.12], maderaOsc); for (const dx of [-1.0, 1.0]) caja([0.3, 0.9, 0.45], [PES[0] + dx, PES[1], 0.3], madera);
const cabosD = [];
for (const dx of [-1.15, 1.15]) { caja([0.14, 0.14, 2.8], [PES[0] + dx, PES[1] + 0.55, 1.4], negro); caja([0.14, 0.9, 0.14], [PES[0] + dx, PES[1] + 0.15, 2.8], negro);
  const gc = new THREE.Group(); gc.position.set(PES[0] + dx, PES[1] - 0.25, 2.75); gD.add(gc); caja([0.04, 0.04, 1.6], [0, 0, -0.8], toon([0.80, 0.70, 0.48], 0.8), [0, 0, 0], gc);
  cil(0.07, 0.12, [0, 0, -1.62], maderaOsc, 8, gc); cabosD.push(gc); en(gD); }
// barriles, cajones, rollo de cabo, escotilla
traer('Barrel_01', [DX - 4.4, 3.6, 0], 0.3); traer('Barrel_01', [DX - 4.5, 2.5, 0], 1.2); traer('wooden_crate_01', [DX + 4.6, 1.8, 0], 0.3); traer('wooden_crate_01', [DX + 4.6, 1.8, 0.95], 0.9, 0.85);
traer('wooden_bucket_01', [DX + 2.4, 5.1, 0], 0.4);
{ const rc = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.12, 8, 20), toon([0.80, 0.70, 0.48], 0.8)); rc.position.set(DX - 2.6, 5.0, 0.12); rc.castShadow = true; gD.add(rc);
  const rc2 = rc.clone(); rc2.position.set(DX - 2.6, 5.0, 0.32); rc2.scale.setScalar(0.8); gD.add(rc2); }

const megafono = new THREE.Group(); mundo.add(megafono); en(megafono);
{ const m = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.06, 0.6, 16, 1, true), toon([0.86, 0.82, 0.70], 0.8)); m.material.side = THREE.DoubleSide; m.rotation.z = Math.PI / 2; megafono.add(m);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 18).rotateY(Math.PI / 2), negro); r.position.x = -0.3; megafono.add(r); }
en(null);

// ============================== BUQUE FARO ==============================
const gF = en(new THREE.Group()); mundo.add(gF);
caja([600, 600, 0.1], [FX, 200, -3.4], agua);
caja([11, 14, 0.2], [FX, 1, -0.1], tablasOsc);
for (const s of [-1, 1]) { caja([0.3, 14, 1.0], [FX + s * 5.5, 1, 0.5], rojo); caja([0.4, 14.2, 0.12], [FX + s * 5.5, 1, 1.05], blanco); caja([0.3, 14, 3.5], [FX + s * 5.5, 1, -1.8], rojo); }
caja([11.2, 0.3, 1.0], [FX, 6.0, 0.5], rojo); caja([11.4, 0.4, 0.12], [FX, 6.0, 1.05], blanco);
for (let x = -5; x <= 5; x += 1.25) caja([0.08, 0.08, 0.5], [FX + x, 5.95, 1.35], blanco); caja([11.2, 0.1, 0.08], [FX, 5.95, 1.62], blanco);
// la casilla con el nombre y el palo de la linterna
caja([3.4, 2.4, 2.6], [FX + 3.2, 4.4, 1.3], blanco); caja([3.7, 2.7, 0.2], [FX + 3.2, 4.4, 2.7], rojo);
caja([3.1, 0.06, 0.6], [FX + 3.2, 3.17, 2.05], rojo); { const t = texto('CAPE LOOKOUT', 0.32, '#ffffff', { ancho: 2.9 }); t.position.set(FX + 3.2, 3.13, 2.05); }
caja([0.9, 0.08, 1.9], [FX + 2.4, 3.18, 0.95], maderaOsc); { const v = cil(0.22, 0.06, [FX + 3.9, 3.18, 1.3], vidrio, 14); v.rotation.x = Math.PI / 2; }
cil(0.18, 7.5, [FX - 2.6, 4.6, 3.75], blanco, 12); caja([1.3, 1.3, 0.12], [FX - 2.6, 4.6, 6.4], negro);
const linterna = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), liso([1, 0.9, 0.6], 0.4, [1, 0.85, 0.45], 2.5)); linterna.position.set(FX - 2.6, 4.6, 6.95); gF.add(linterna);
for (let i = 0; i < 4; i++) caja([0.06, 0.06, 1.0], [FX - 2.6 + 0.5 * Math.cos(i * Math.PI / 2 + 0.78), 4.6 + 0.5 * Math.sin(i * Math.PI / 2 + 0.78), 6.95], negro);
caja([1.4, 1.4, 0.1], [FX - 2.6, 4.6, 7.5], negro);
cable([FX - 2.6, 4.6, 7.4], [FX - 5.4, 0, 1.1], 0.1, 0.02); cable([FX - 2.6, 4.6, 7.4], [FX + 0.2, 6.0, 1.1], 0.1, 0.02);
{ const sv = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.12, 10, 24).rotateX(Math.PI / 2), toon([0.92, 0.38, 0.18], 0.75)); sv.position.set(FX - 0.6, 5.82, 1.1); sv.castShadow = true; gF.add(sv); }
traer('Barrel_01', [FX - 4.4, 3.2, 0], 0.5); traer('wooden_bucket_01', [FX - 3.6, 2.4, 0], 0.4); traer('wooden_crate_01', [FX + 4.6, 1.8, 0], 0.2);
{ const rc = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 8, 20), toon([0.80, 0.70, 0.48], 0.8)); rc.position.set(FX + 1.2, 5.2, 0.12); gF.add(rc); }
// la goleta que pasa a lo lejos
const gLejos = goleta(gF, false); gLejos.scale.setScalar(0.5); gLejos.position.set(FX + 9, 46, -3.4 - 0.6);
en(null);

// ============================== CAMAROTE / COCINA ==============================
const gC = en(new THREE.Group()); mundo.add(gC);
const CF = 5.5;
caja([7.6, 9, 0.2], [CX, 1, -0.1], tablas);
I.cuarto(CX, 7.2, CF, 3.9, tablasOsc, maderaOsc, -3, maderaOsc);
for (let y = -2.6; y < CF; y += 1.5) caja([7.2, 0.25, 0.3], [CX, y, 3.72], maderaOsc);                           // baos del techo
// pared del fondo: ojos de buey, la carta náutica, las marcas de los instrumentos, el estante de frascos
for (const x of [CX + 0.6, CX + 2.6]) { const v = cil(0.34, 0.08, [x, CF - 0.03, 2.3], vidrio, 18); v.rotation.x = Math.PI / 2;
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.07, 8, 22).rotateX(Math.PI / 2), bronce); r.position.set(x, CF - 0.05, 2.3); gC.add(r); }
const mapaTex = lienzo(512, 340, g => { g.fillStyle = '#e8d9a8'; g.fillRect(0, 0, 512, 340); g.fillStyle = '#9cc6dc'; g.beginPath(); g.moveTo(512, 0); g.lineTo(250, 0);
  g.bezierCurveTo(300, 90, 220, 150, 280, 210); g.bezierCurveTo(320, 260, 240, 300, 260, 340); g.lineTo(512, 340); g.closePath(); g.fill();
  g.strokeStyle = '#6a4a2a'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#b44a3a'; g.lineWidth = 6; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(470, 40); g.lineTo(330, 170); g.lineTo(300, 220); g.stroke();
  g.setLineDash([]); g.lineWidth = 10; g.beginPath(); g.moveTo(285, 205); g.lineTo(315, 235); g.moveTo(315, 205); g.lineTo(285, 235); g.stroke();
  g.strokeStyle = '#3a2a1a'; g.lineWidth = 14; g.strokeRect(0, 0, 512, 340); });
caja([1.75, 0.04, 1.2], [CX - 1.6, CF - 0.03, 2.35], maderaOsc); planoTex(mapaTex, 1.6, 1.06, gC, [CX - 1.6, CF - 0.07, 2.35]);
// las marcas: dónde colgaban el sextante y el cronómetro, y el hueco de la bitácora en el escritorio
const marcasTex = lienzo(512, 256, g => { g.strokeStyle = '#f1e3c0'; g.lineWidth = 8; g.setLineDash([16, 12]);
  g.beginPath(); g.moveTo(70, 40); g.lineTo(200, 40); g.lineTo(135, 200); g.closePath(); g.stroke(); g.beginPath(); g.arc(135, 190, 46, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  g.beginPath(); g.arc(360, 128, 70, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = '#2a1a0e'; for (const x of [135, 360]) { g.beginPath(); g.arc(x, x === 135 ? 30 : 48, 9, 0, 7); g.fill(); } });
planoTex(marcasTex, 1.4, 0.7, gC, [CX - 1.6, CF - 0.06, 1.45]);
const pupitre = I.mesa(CX - 1.6, CF - 0.55, 1.3, 0.7, 0.82, I.madera);
const huecoTex = lienzo(256, 180, g => { g.strokeStyle = '#f6e9c8'; g.lineWidth = 9; g.setLineDash([18, 12]); g.strokeRect(14, 14, 228, 152); });
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.44), new THREE.MeshBasicMaterial({ map: huecoTex, transparent: true })); m.position.set(CX - 1.6, CF - 0.55, pupitre + 0.012); gC.add(m); }
cil(0.035, 0.18, [CX - 1.05, CF - 0.5, pupitre + 0.09], negro, 8); caja([0.2, 0.28, 0.01], [CX - 2.05, CF - 0.55, pupitre + 0.006], papelM, [0, 0, 0.3]);
I.estante(CX + 1.6, CF - 0.2, 3.1, 1.6, 'frascos');
// la estufa con la olla humeante, a la derecha
const ESX = CX + 2.4, ESY = CF - 0.6;
caja([1.4, 0.8, 1.0], [ESX, ESY, 0.5], negro); caja([1.5, 0.9, 0.08], [ESX, ESY, 1.04], gris); cil(0.1, 2.8, [ESX + 0.4, ESY + 0.2, 2.5], negro, 10);
caja([0.6, 0.05, 0.4], [ESX, ESY - 0.42, 0.5], toon([0.9, 0.45, 0.12], 0.8));
const olla = cil(0.28, 0.34, [ESX - 0.25, ESY, 1.25], gris, 18); cil(0.3, 0.04, [ESX - 0.25, ESY, 1.43], gris, 18);
cil(0.24, 0.07, [ESX + 0.38, ESY, 1.12], negro, 16); { const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), comidaM); f.scale.z = 0.5; f.position.set(ESX + 0.38, ESY, 1.18); gC.add(f); }
// la mesa servida, en el medio
const MX = CX + 0.5, MY = 2.6;
const mesaZ = I.mesa(MX, MY, 2.0, 1.1, 0.78, I.madera);
caja([2.6, 1.45, 0.02], [MX, MY, mesaZ + 0.005], toon([0.95, 0.93, 0.88], 0.85));
for (const [dx, dy] of [[-0.8, -0.35], [0, -0.35], [0.8, -0.35], [-0.5, 0.35], [0.5, 0.35]]) {
  cil(0.22, 0.03, [MX + dx, MY + dy, mesaZ + 0.03], blanco, 18); const f = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), comidaM); f.scale.z = 0.55; f.position.set(MX + dx, MY + dy, mesaZ + 0.08); f.castShadow = true; gC.add(f);
  cil(0.06, 0.13, [MX + dx + 0.27, MY + dy, mesaZ + 0.08], toon([0.85, 0.9, 0.95], 0.85), 10); caja([0.03, 0.2, 0.01], [MX + dx - 0.27, MY + dy, mesaZ + 0.03], gris); }
{ const p = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), panM); p.scale.set(1.4, 0.8, 0.55); p.position.set(MX, MY, mesaZ + 0.1); p.castShadow = true; gC.add(p); }
cil(0.09, 0.25, [MX - 0.15, MY + 0.05, mesaZ + 0.14], toon([0.55, 0.32, 0.18], 0.75), 12);
I.silla(MX - 1.35, MY, rad(-90)); I.silla(MX + 1.35, MY, rad(90)); I.silla(MX - 0.5, MY + 0.95, rad(180)); I.silla(MX + 0.5, MY + 0.95, rad(180));
R.techo('hanging_industrial_lamp', [MX, MY, 3.2]);
{ const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), liso([1, 0.9, 0.7], 0.4, [1, 0.85, 0.6], 2)); b.position.set(MX, MY, 2.9); gC.add(b); }
R.poner('Barrel_01', [CX - 3.0, CF - 0.6, 0], 0.4); R.poner('wooden_crate_01', [CX - 3.1, 4.0, 0], 0.2);
I.luces(gC, CX, 1.5, 3.3, 18, CF);
en(null);

// ============================== OFICINA ==============================
const gO = en(new THREE.Group()); mundo.add(gO);
const OF = 5.5;
I.baldosas(OX, 8, -3, OF, 0.7, [0.62, 0.50, 0.36], [0.48, 0.36, 0.24]);
I.cuarto(OX, 8, OF, 3.9, revoque, plano([0.92, 0.90, 0.84], false));
I.franja(OX, 8, OF, 1.1, toon([0.42, 0.30, 0.20], 0.75));
// pizarrón con las cuatro hipótesis
const PZ = [OX + 1.5, OF - 0.06, 2.15];
caja([2.9, 0.06, 1.75], [PZ[0], OF - 0.03, PZ[2]], toon([0.16, 0.30, 0.22], 0.75)); caja([3.05, 0.1, 1.9], [PZ[0], OF - 0.01, PZ[2]], maderaOsc);
caja([3.0, 0.2, 0.06], [PZ[0], OF - 0.13, PZ[2] - 0.92], maderaOsc);
{ const t = texto('CASO DEERING', 0.15, '#f4f1e8', { familia: 'mano', ancho: 2.0 }); t.position.set(PZ[0], OF - 0.07, PZ[2] + 0.68); }
const ICON = {
  pirat: g => { g.fillStyle = '#15171c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(128, 100, 58, 0, 7); g.fill(); g.fillRect(98, 120, 60, 46); g.fillStyle = '#15171c';
    for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 23, 96, 14, 0, 7); g.fill(); } g.fillRect(104, 146, 48, 6); g.strokeStyle = '#f4f1e8'; g.lineWidth = 16; g.lineCap = 'round';
    g.beginPath(); g.moveTo(44, 190); g.lineTo(212, 236); g.moveTo(212, 190); g.lineTo(44, 236); g.stroke(); },
  motin: g => { g.fillStyle = '#e9d29a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f2b98a'; g.strokeStyle = '#1e1428'; g.lineWidth = 9; g.beginPath(); g.roundRect(70, 108, 116, 100, 18); g.fill(); g.stroke();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(70 + i * 29, 46, 27, 84, 12); g.fill(); g.stroke(); } g.beginPath(); g.roundRect(40, 128, 46, 30, 10); g.fill(); g.stroke();
    g.strokeStyle = '#c8443a'; g.lineWidth = 10; g.beginPath(); g.moveTo(24, 30); g.lineTo(50, 56); g.moveTo(232, 30); g.lineTo(206, 56); g.stroke(); },
  hura: g => { g.fillStyle = '#5a6a86'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c9d2e0'; for (const [x, y, r] of [[77, 82, 46], [128, 66, 58], [179, 86, 46], [128, 102, 50]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#ffd23a'; g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.beginPath(); g.moveTo(140, 115); g.lineTo(102, 174); g.lineTo(128, 174); g.lineTo(102, 243); g.lineTo(168, 154); g.lineTo(140, 154); g.closePath(); g.fill(); g.stroke(); },
  contra: g => { g.fillStyle = '#d8c08c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#9a5f2e'; g.strokeStyle = '#1e1428'; g.lineWidth = 9; g.beginPath(); g.ellipse(128, 133, 70, 97, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#15171c'; g.fillRect(60, 76, 136, 11); g.fillRect(60, 178, 136, 11); g.fillStyle = '#f4f1e8'; g.fillRect(90, 112, 76, 42); g.fillStyle = '#15171c'; g.font = '800 30px Montserrat'; g.textAlign = 'center'; g.fillText('RON', 128, 145); },
};
const ICONOS = Object.values(ICON).map((f, i) => { const tex = lienzo(256, 256, g => { f(g); g.strokeStyle = '#f4f1e8'; g.lineWidth = 12; g.strokeRect(0, 0, 256, 256); });
  const m = planoTex(tex, 0.58, 0.58, gO, [PZ[0] - 1.0 + i * 0.68, OF - 0.09, PZ[2] - 0.1]); m.material.transparent = false; return m; });
// bandera de 1921, ventana, archivero, reloj, biblioteca
const banderaTex = lienzo(380, 200, g => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#f4f1e8' : '#b5283a'; g.fillRect(0, i * 200 / 13, 380, 200 / 13 + 1); }
  g.fillStyle = '#2a3f7a'; g.fillRect(0, 0, 160, 108); g.fillStyle = '#fff'; for (let a = 0; a < 6; a++) for (let b = 0; b < 8; b++) { g.beginPath(); g.arc(12 + b * 19, 10 + a * 17.5, 3.5, 0, 7); g.fill(); } });
caja([1.4, 0.03, 0.78], [OX - 1.5, OF - 0.02, 2.6], maderaOsc); planoTex(banderaTex, 1.3, 0.68, gO, [OX - 1.5, OF - 0.05, 2.6]);
I.ventanaY(OX - 3.0, OF - 0.01, 2.0, 1.2, 1.5);
I.contra('drawer_cabinet', OX + 3.3, OF); I.contra('wooden_bookshelf_worn', OX - 3.2, OF);
R.poner('wall_clock', [OX - 0.1, OF - 0.05, 3.1], 0, { centro: true });
// el escritorio con el expediente y el mapa
const EX0 = OX - 0.2, EY = 2.6;
const escZ = I.mesa(EX0, EY, 2.2, 1.0, 0.8, I.madera);
caja([2.0, 0.85, 0.5], [EX0, EY, 0.25], maderaOsc);
caja([0.62, 0.44, 0.03], [EX0 - 0.45, EY - 0.1, escZ + 0.015], toon([0.85, 0.68, 0.38], 0.8), [0, 0, 0.15]);
{ const t = texto('CASO', 0.1, '#3a2a1a', { ancho: 0.5 }); t.rotation.x = rad(-90); t.position.set(EX0 - 0.45, EY - 0.1, escZ + 0.035); t.rotation.z = 0.15; }
caja([0.8, 0.55, 0.01], [EX0 + 0.5, EY + 0.05, escZ + 0.006], papelM, [0, 0, -0.1]); caja([0.3, 0.2, 0.25], [EX0 + 0.85, EY + 0.3, escZ + 0.12], toon([0.25, 0.25, 0.28], 0.7));
cil(0.06, 0.24, [EX0 - 0.95, EY + 0.3, escZ + 0.12], gris, 10);
const sello = new THREE.Group(); gO.add(sello); en(sello);
caja([0.6, 0.2, 0.02], [0, 0, 0], plano([0.85, 0.15, 0.12])); { const t = texto('CERRADO', 0.13, '#ffffff', { ancho: 0.55, padre: sello }); t.rotation.x = rad(-90); t.position.set(0, 0, 0.012); }
en(gO);
R.poner('potted_plant_01', [OX + 3.2, 1.0, 0], 0); R.poner('cardboard_box_01', [OX - 3.0, 0.8, 0], 0.4);
R.poner('ceiling_fan', [OX, 2.5, 3.4], 0, { centro: true });
I.luces(gO, OX, 1.5, 3.3, 16, OF);
en(null);

// ============================== personajes ==============================
const CREW_ROPA = [['chaleco', 'boina', ['bigote']], ['camisa', 'pelo_negro', []], ['mameluco', 'gorra_marron', []], ['chaleco_marron', 'pelo_marron', ['barba_negra']],
  ['remera', 'pelo_rubio', []], ['descamisado', 'gorra_gris', []], ['chaleco', 'pelo_gris', ['barba_bigote_gris']], ['camisa', 'boina', []], ['mameluco', 'pelo_marron', ['bigote']],
  ['chaleco_marron', 'gorra_marron', []], ['remera', 'pelo_negro', ['barba_negra']]];
const CREW = CREW_ROPA.map(([ropa, sombrero, extras]) => personaje({ ropa, sombrero, extras, manos: 'mano_clara', calzado: 'bota' }));
const G1 = personaje({ ropa: 'capitan', sombrero: 'gorra_capitan', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' });
const G2 = personaje({ ropa: 'capitan', sombrero: 'gorra_capitan', manos: 'mano_clara', calzado: 'zapato' });
const KP = personaje({ ropa: 'mameluco', sombrero: 'gorra_azul', extras: ['barba_bigote_gris'], manos: 'mano_clara', calzado: 'bota' });
const I1 = personaje({ ropa: 'traje', sombrero: 'fedora', manos: 'mano_clara', calzado: 'zapato' });
const I2 = personaje({ ropa: 'traje_marron', sombrero: 'bombin', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato_marron' });
const I3 = personaje({ ropa: 'traje', sombrero: 'pelo_gris', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });
const PE = personaje({ ropa: 'campesino', sombrero: 'canotier', extras: ['barba_negra'], manos: 'mano', calzado: 'bota' });
const TODOS = [...CREW, G1, G2, KP, I1, I2, I3, PE];
const VISERA = [POSES.quieto[0], [[0.27, 1.02], [0.58, 1.32], [0.16, 1.78]]];
const VISERA_I = [[[-0.27, 1.02], [-0.58, 1.32], [-0.16, 1.78]], POSES.quieto[1]];
const MEGA = [POSES.quieto[0], [[0.27, 1.02], [0.12, 1.22], [-0.18, 1.52]]];
const OREJA = [POSES.quieto[0], [[0.27, 1.02], [0.62, 1.30], [0.42, 1.82]]];
const LEE = [[[-0.27, 1.02], [-0.42, 0.80], [-0.12, 1.12]], [[0.27, 1.02], [0.42, 0.80], [0.12, 1.12]]];
const AGACHA = [[[-0.27, 1.02], [-0.44, 0.62], [-0.40, 0.24]], [[0.27, 1.02], [0.50, 0.55], [0.62, 0.10]]];
const oculto = { visible: false };
const andaY = (t, t0, t1, x, y0, y1) => { const u = lin(t, t0, t1), y = lerp(y0, y1, u), fase = Math.abs(y - y0) / 0.62;
  return u > 0 && u < 1 ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };
const anda = (t, t0, t1, x0, y0, x1, y1) => { const u = lin(t, t0, t1), x = lerp(x0, x1, u), y = lerp(y0, y1, u), fase = Math.hypot(x - x0, y - y0) / 0.62;
  return u > 0 && u < 1 ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };
const signo = (m, on, P, dx, size = 0.55, t = 0) => { if (!on) return; const p = P.punto(dx, 2.75); ver(m, true, ...toBl(p), size * (on === true ? 1 : on)); };
const tb = new THREE.Vector3();
const toBl = p => { tb.copy(p); mundo.worldToLocal(tb); return [tb.x, tb.y, tb.z]; };
function puff(i, t, t0, x, y, z, tam = 1) { PUFF[i].forEach((m, j) => { const u = (t - t0 - j * 0.04) / 0.65;
  ver(m, u > 0 && u < 1, x + (j - 1) * 0.35 * u, y - 0.1, z + 0.5 * u + (j % 2) * 0.2, tam * (0.35 + 0.55 * u), tam * (0.35 + 0.55 * u), 0.85 * (1 - u * u)); }); }

// posiciones de los once en la borda de la goleta encallada
const BORDA = Array.from({ length: 11 }, (_, i) => enBarco(-5 + i * 1.0, -AN / 2 + 0.85));

// ---------- cámara ----------
const SG = [enBarco(-2, -AN / 2 - 4.5), enBarco(2, -AN / 2 - 5.2)];   // los guardacostas al pie de la goleta (final)
k.shots([
  // PLAYA: la goleta encallada ya en cuadro, cámara en movimiento
  { t: 0, pos: [6.0, -16.0, 2.4], look: [-0.5, 12, 6.0], des: 0.3 },
  { t: 1.45, pos: [-3.0, -1.5, 1.5], look: [-4.5, 11, 10.5], des: 0.3 },
  { t: 2.85, pos: [2.2, 3.0, 2.3], look: [1.6, 11, 4.6], des: 0.4 },
  { t: c[1], pos: [0.3, -1.0, 2.6], look: [0.3, 11.6, 6.8], des: 0.3 },
  { t: T.esf - 0.15, pos: [-1.0, 4.0, 3.4], look: [-1.2, 11.6, 7.3], des: 0.4 },
  { t: 6.75, pos: [1.0, -12.0, 2.4], look: [0.0, 10, 5.0], des: 0.3 },
  // CUBIERTA: días antes, el grito con el megáfono
  { t: c[2] - 0.05, pos: [DX + 2.8, -4.0, 2.2], look: [DX - 1.6, 2.2, 2.0], cut: true, des: 0.4 },
  { t: T.antes + 0.75, pos: [DX - 0.2, -1.4, 2.0], look: [DX - 2.0, 1.4, 2.2], des: 0.6 },
  // BUQUE FARO: el guardián escucha
  { t: T.guarda - 0.1, pos: [FX + 0.6, -3.6, 2.2], look: [FX + 0.1, 2.6, 2.0], cut: true, des: 0.45 },
  { t: T.mega - 0.15, pos: [DX - 1.3, -0.4, 1.9], look: [DX - 2.4, 1.4, 2.4], cut: true, des: 0.8 },
  { t: T.anclas - 0.3, pos: [FX + 1.1, -2.0, 1.9], look: [FX + 0.1, 2.6, 2.2], cut: true },
  { t: T.algo - 0.1, pos: [FX - 1.4, -4.6, 2.3], look: [FX + 2.4, 8, 2.4], des: 0.35 },
  // CUBIERTA: ningún oficial, la tripulación da vueltas por la popa
  { t: T.ofic - 0.3, pos: [DX + 0.8, -3.6, 2.2], look: [TIM[0], 4.0, 1.8], cut: true, des: 0.4 },
  { t: T.tripu - 0.05, pos: [DX + 1.8, -0.8, 1.7], look: [TIM[0] + 0.2, 4.0, 1.6], des: 0.5 },
  { t: T.popa - 0.1, pos: [DX - 4.0, -2.4, 2.4], look: [TIM[0] + 0.4, 4.4, 1.5], des: 0.45 },
  // los guardacostas suben: no hay nadie; faltan los botes
  { t: c[4], pos: [DX + 1.6, -4.8, 2.2], look: [DX - 1.9, 2.4, 1.8], des: 0.35 },
  { t: T.nadie3 - 0.35, pos: [DX, -2.6, 2.1], look: [DX, 2.4, 2.0], des: 0.5 },
  { t: T.faltan - 0.1, pos: [DX + 1.6, -1.4, 2.3], look: [PES[0], PES[1], 1.9], des: 0.5 },
  // CAMAROTE: sin bitácora ni instrumentos; la comida servida
  { t: T.bitac - 0.05, pos: [CX - 0.6, -1.4, 2.0], look: [CX - 1.6, CF, 1.7], cut: true, des: 0.5 },
  { t: T.instr - 0.1, pos: [CX - 1.5, 2.2, 1.9], look: [CX - 1.6, CF, 1.6], foco: 3.3, des: 1.2 },
  { t: c[5], pos: [CX + 0.3, -2.8, 2.2], look: [CX + 0.4, 3.6, 1.6], des: 0.4 },
  { t: T.raro - 0.1, pos: [ESX - 0.8, 1.6, 2.0], look: [ESX - 0.1, ESY, 1.4], des: 0.9 },
  { t: T.cocina - 0.1, pos: [MX + 0.1, 0.2, 2.15], look: [MX, MY - 0.1, 0.9], foco: 2.9, des: 1.4 },
  { t: T.sentar - 0.6, pos: [MX - 1.6, -2.4, 2.2], look: [MX, MY + 0.4, 1.6], des: 0.45 },
  // ORILLA: ni rastro
  { t: c[6], pos: [24.6, -5.0, 2.2], look: [24.2, 4.0, 1.9], cut: true, des: 0.35 },
  { t: T.jamas + 0.45, pos: [22.6, -1.4, 2.0], look: [23.4, 2.6, 2.1], des: 0.55 },
  { t: T.rastro - 0.2, pos: [26.2, -6.5, 5.0], look: [24.4, 6.5, 0.4], des: 0.3 },
  { t: T.uno - 0.15, pos: [25.8, -1.2, 2.0], look: [25.0, 3.0, 2.0], des: 0.55 },
  // OFICINA: la investigación y las hipótesis
  { t: c[7], pos: [OX - 0.1, -3.4, 2.2], look: [OX - 0.1, OF, 1.7], cut: true, des: 0.4 },
  { t: T.investiga = at('investiga', c[7]), pos: [PZ[0] - 0.25, 1.2, 2.2], look: [PZ[0] - 0.2, OF, 2.1], des: 0.6 },
  { t: T.motin - 0.1, pos: [PZ[0] - 0.2, 1.6, 2.1], look: [PZ[0] - 0.1, OF, 2.1], des: 0.6 },
  { t: T.huracan - 0.1, pos: [PZ[0] + 0.2, 1.3, 2.25], look: [PZ[0] - 0.05, OF, 2.05], des: 0.6 },
  { t: T.contra - 0.05, pos: [OX + 0.7, -1.4, 2.1], look: [PZ[0] - 0.2, OF, 1.9], des: 0.45 },
  // BOTELLA
  { t: c[8] - 0.05, pos: [-24.8, -5.6, 2.2], look: [-26.0, 4.0, 1.4], cut: true, des: 0.35 },
  { t: T.botella + 0.05, pos: [-24.4, 1.3, 0.8], look: [-24.7, 3.5, 0.25], foco: 2.4, des: 1.4 },
  { t: T.mensaje - 0.1, pos: [-25.5, -0.9, 2.1], look: [-26.0, 3.0, 2.0], des: 0.55 },
  { t: T.pesc - 0.15, pos: [-24.3, -2.8, 2.2], look: [-26.0, 3.2, 1.9], des: 0.45 },
  // OFICINA: sin pruebas, caso cerrado
  { t: c[9] - 0.05, pos: [OX + 0.2, -2.8, 2.2], look: [OX + 0.1, OF, 1.6], cut: true, des: 0.4 },
  { t: T.caso - 0.15, pos: [EX0 - 0.3, 0.9, 2.1], look: [EX0 - 0.4, EY, 0.9], foco: 2.0, des: 1.3 },
  { t: T.cerro + 0.55, pos: [OX + 1.2, -3.6, 2.3], look: [OX + 0.2, OF, 1.8], des: 0.4 },
  // PLAYA: cierra como abre
  { t: c[10] - 0.05, pos: [6.0, -9.5, 2.1], look: [0.5, 9, 3.6], cut: true, des: 0.3 },
  { t: T.barco - 0.1, pos: [-1.5, -3.6, 1.5], look: [-1.5, 11, 6.5], des: 0.3 },
  { t: T.pregunta + 0.2, pos: [1.0, -6.0, 2.2], look: [0.5, 9, 4.0], des: 0.3 },
  { t: END - 0.6, pos: [1.0, -14.0, 3.2], look: [0.5, 9, 4.6], des: 0.3, glide: true },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('¡NADIE A BORDO!', T.nadie1 - 0.05, c[1] + 0.05, 84);
grande('COMIDA PREPARADA', T.comida - 0.05, c[6] - 0.1, 80);
grande('¿ADÓNDE FUERON?', T.pregunta + 0.25, END + 1, 84);
const [bx, by] = enBarco(-6.5, -AN / 2);
tag({ text: 'Cabo Hatteras, 1921', en: [bx, by - 0.2, DECKZ - 1.2], off: [0, -380], from: 0.15, to: 2.75 });
tag({ text: 'Velas puestas', en: () => mundo.localToWorld(new THREE.Vector3(...enBarco(-4.5, 0), DECKZ + 9)), off: [200, -120], from: T.velas - 0.1, to: 3.5 });
tag({ text: '11 tripulantes', en: () => CREW[5].punto(0, 2.0), off: [0, -330], from: T.once1 + 0.15, to: T.esf - 0.2 });
tag({ text: 'Días antes…', en: () => CREW[0].punto(0, 2.0), off: [180, -300], from: c[2] + 0.05, to: T.guarda - 0.2 });
tag({ text: 'Guardafaro', en: () => KP.punto(0, 2.0), off: [200, -260], from: T.guarda + 0.1, to: T.mega - 0.25 });
tag({ text: '«¡Perdimos las anclas!»', en: () => KP.punto(0, 2.0), off: [0, -380], from: T.anclas - 0.2, to: T.algo - 0.15 });
tag({ text: 'Algo no cuadra', en: () => KP.punto(0, 2.0), off: [-160, -300], from: T.algo + 0.15, to: T.ofic - 0.4 });
tag({ text: 'Ningún oficial', en: [TIM[0], TIM[1], 2.2], off: [0, -420], from: T.ofic - 0.15, to: T.tripu - 0.15 });
tag({ text: 'Guardacostas', en: () => G1.punto(0, 2.0), off: [-150, -280], from: T.guardac + 0.1, to: T.nadie3 - 0.45 });
tag({ text: 'Sin botes', en: [PES[0], PES[1], 2.2], off: [-120, -330], from: T.faltan + 0.1, to: T.bitac - 0.15 });
tag({ text: 'Sin bitácora', en: [CX - 1.6, CF - 0.55, 0.9], off: [180, -260], from: T.bitac + 0.05, to: T.instr - 0.15 });
tag({ text: 'Sin instrumentos', en: [CX - 1.6, CF - 0.1, 1.5], off: [0, -380], from: T.instr + 0.05, to: c[5] - 0.1 });
tag({ text: 'Ni rastro', en: [24.4, 5.0, 0.2], off: [0, -340], from: T.rastro + 0.05, to: T.uno - 0.2 });
tag({ text: 'Ni uno solo', en: () => G2.punto(0, 2.0), off: [-120, -300], from: T.uno + 0.05, to: c[7] - 0.1 });
tag({ text: 'EE. UU. investiga', en: () => I2.punto(0, 2.0), off: [0, -330], from: c[7] + 0.15, to: T.investiga + 0.1 });
const HIP = [['Piratas', T.pirat], ['Motín', T.motin], ['Huracán', T.huracan], ['Contrabandistas', T.contra]];
HIP.forEach(([txt, t0], i) => tag({ text: txt, en: [PZ[0] - 1.0 + i * 0.68, OF - 0.1, PZ[2] - 0.45], off: [0, 110], from: t0 + 0.05, to: (HIP[i + 1] ? HIP[i + 1][1] : c[8]) - 0.1 }));
tag({ text: 'Una botella', en: () => mundo.localToWorld(new THREE.Vector3(BOT.x, BOT.y, 0.3)), off: [120, -300], from: T.botella + 0.1, to: T.mensaje - 0.15 });
tag({ text: 'Pescador', en: () => PE.punto(0, 2.0), off: [180, -250], from: T.pesc + 0.05, to: T.falsif + 0.1 });
tag({ text: 'La falsificó', en: () => PE.punto(0, 2.0), off: [-120, -330], from: T.falsif + 0.2, to: c[9] - 0.1 });
tag({ text: 'Sin pruebas', en: () => I1.punto(0, 2.0), off: [100, -300], from: T.probar - 0.2, to: T.caso - 0.2 });
tag({ text: 'Caso cerrado', en: [EX0 - 0.45, EY - 0.1, escZ + 0.1], off: [0, -380], from: T.cerro + 0.15, to: c[10] - 0.1 });

// ---------- sonidos ----------
sfx(0.05, 'hiss', 0.35); sfx(T.nadie1, 'boom', 0.5);
VANISH.forEach(v => sfx(v, 'puff', 0.35)); sfx(T.nadie2, 'hiss', 0.3);
sfx(T.mega, 'thud', 0.35); sfx(T.anclas, 'clang', 0.35);
for (let i = 0; i < 3; i++) sfx(CREW_GONE + 0.08 * i, 'puff', 0.3);
sfx(T.suben + 0.1, 'step', 0.4); sfx(T.suben + 0.45, 'step', 0.4); sfx(T.faltan, 'clang', 0.3);
sfx(T.raro, 'riser', 0.4); sfx(T.cocina, 'hiss', 0.35);
sfx(c[6] + 0.3, 'riser_to', 0.8); sfx(c[6] + 0.32, 'boom', 0.5);
sfx(T.pirat, 'clang', 0.3); sfx(T.motin, 'tap', 0.4); sfx(T.huracan, 'thud', 0.35); sfx(T.contra, 'tap', 0.4);
sfx(T.botella + 0.3, 'tap', 0.4); sfx(T.falsif, 'pop', 0.45); sfx(T.cerro, 'thud', 0.6);
sfx(c[10], 'boom', 0.4);
k.sacudir(T.cerro + 0.02, 0.05, 0.4);

// ============================== línea de tiempo ==============================

const PEX = -26.2, PEY = 2.9;

function playa(t, on) {
  gP.visible = on; if (!on) return;
  OLAS.forEach(o => { const u = (t * 0.16 + o.f) % 1; o.g.position.y = OR + 3.5 - 4.6 * u; o.g.scale.y = 1; o.g.children.forEach(m => { m.visible = u < 0.92; }); });
  velasGoleta.forEach((m, i) => { m.scale.x = 1 + 0.015 * Math.sin(t * 1.7 + i); });
  // los once en la borda (aparecen en "once" y se esfuman de a uno)
  if (t >= T.once1 - 0.25 && t < c[2]) CREW.forEach((P, i) => { const [x, y] = BORDA[i];
    const ap = back(lin(t, T.once1 - 0.25 + i * 0.03, T.once1 + 0.1 + i * 0.03));
    if (t < VANISH[i]) P.posar(vivo({ x, y, alto: DECKZ, escala: Math.max(ap, 0.01), cara: t < T.esf - 0.3 ? 'serio' : 'sorpresa', brazos: t > T.esf - 0.3 ? mezclar(POSES.quieto, ARRIBA, prog(t, T.esf - 0.3, T.esf)) : 'quieto' }, t, i));
    puff(i, t, VANISH[i], x, y - 0.3, DECKZ + 1.3, 1.1); });
  const s1 = t >= 2.85 && t < c[1];
  ver(Q[0], s1, ...enBarco(1.5, -AN / 2 - 0.2), DECKZ + 1.6 + 0.08 * Math.sin(t * 5), popIn(t, 3.0, c[1] + 0.2) * 1.0);
  ver(Q[1], t > VANISH[10] + 0.3 && t < c[2], ...enBarco(0, -AN / 2 - 0.5), DECKZ + 2.0 + 0.1 * Math.sin(t * 5), popIn(t, VANISH[10] + 0.3, c[2]) * 2.4);
  // la orilla: los guardacostas buscan (frase 7)
  if (t >= c[6] - 0.1 && t < c[7]) {
    G1.posar(vivo({ x: 23.4, y: 2.4, cara: t > T.jamas + 0.4 ? 'triste' : 'serio', brazos: t > T.uno ? ENCOGE : VISERA, ladeo: 10 * Math.sin(t * 1.4) }, t, 1));
    G2.posar(vivo({ x: 25.1, y: 3.1, cara: t > T.rastro ? 'triste' : 'serio', brazos: t > T.uno ? mezclar(VISERA_I, ENCOGE, prog(t, T.uno, T.uno + 0.3)) : VISERA_I, ladeo: -10 * Math.sin(t * 1.3 + 1) }, t, 2));
    signo(Q[2], t > T.jamas && t < c[7] ? popIn(t, T.jamas, c[7]) : 0, G1, -0.5);
    signo(Q[3], t > T.rastro && t < c[7] ? popIn(t, T.rastro, c[7]) : 0, G2, 0.5);
  }
  // la botella y el pescador (frase 9)
  if (t >= c[8] - 0.1 && t < c[9]) {
    const llega = T.botella + 0.2, agacha = prog(t, llega, llega + 0.3) * (1 - prog(t, T.mensaje - 0.45, T.mensaje - 0.15)), lee = t > T.mensaje - 0.2;
    gBot.visible = !lee;
    if (t < llega) PE.posar(vivo({ ...camina(t, c[8] - 0.1, llega, PEX - 3.2, PEX, PEY), cara: 'normal' }, t, 3));
    else PE.posar(vivo({ x: PEX, y: PEY, cara: t > T.falsif - 0.1 ? 'canchero' : t > T.capt ? 'sorpresa' : lee ? 'serio' : 'feliz', brazos: lee ? (t > T.falsif ? mezclar(LEE, ENCOGE, prog(t, T.falsif, T.falsif + 0.3)) : LEE) : mezclar(POSES.quieto, AGACHA, agacha),
      alto: -0.35 * agacha, inclina: 10 * agacha, ladeo: t > T.falsif ? 8 * Math.sin(t * 6) : 0 }, t, 3));
    notaG.visible = lee && t < T.falsif + 0.2;
    if (notaG.visible) { const h = PE.punto(0, 0.95); const [x, y, z] = toBl(h); notaG.position.set(x, y - 0.25, z - 0.1); notaG.rotation.z = Math.atan2(camera.position.x - x, -(camera.position.y - y)) * 0; notaG.scale.setScalar(back(lin(t, T.mensaje - 0.2, T.mensaje + 0.1))); }
    if (t > T.pesc) ver(EX[0], true, ...toBl(PE.punto(0.5, 2.75)), 0.5 * popIn(t, T.pesc, c[9]));
  } else { gBot.visible = true; notaG.visible = false; }
  // final: los dos guardacostas al pie de la goleta
  if (t >= c[10] - 0.1) {
    G1.posar(vivo({ x: SG[0][0], y: SG[0][1], cara: t > T.fueron ? 'sorpresa' : 'triste', brazos: t > T.pregunta ? ENCOGE : 'quieto' }, t, 1));
    G2.posar(vivo({ x: SG[1][0], y: SG[1][1], cara: t > T.fueron ? 'sorpresa' : 'serio', brazos: t > T.pregunta ? mezclar(POSES.quieto, ENCOGE, prog(t, T.pregunta, T.pregunta + 0.3)) : VISERA_I }, t, 2));
    signo(Q[2], t > T.pregunta ? popIn(t, T.pregunta, END + 9) : 0, G1, -0.5);
    signo(Q[3], t > T.fueron ? popIn(t, T.fueron, END + 9) : 0, G2, 0.5);
    ver(Q[4], t > T.barco, ...enBarco(-1, -AN / 2 - 0.5), DECKZ + 2.6 + 0.1 * Math.sin(t * 4), 2.6 * popIn(t, T.barco + 0.2, END + 9));
  }
}

function cubierta(t, on) {
  gD.visible = on; if (!on) return;
  cabosD.forEach((g, i) => { g.rotation.x = 0.12 * Math.sin(t * 1.6 + i * 2); });
  timon.rotation.y = 0.25 * Math.sin(t * 0.8);
  // el grito: el marinero en la borda izquierda con el megáfono
  if (t < T.guarda + 0.5 || (t >= T.mega - 0.2 && t < T.anclas - 0.3)) {
    const say = Math.max(0, Math.sin(t * 11)), u = prog(t, c[2] + 0.1, c[2] + 0.45);
    const br = mezclar(POSES.quieto, MEGA, u), P = CREW[0];
    P.posar(vivo({ x: DX - 2.0, y: 1.6, cara: say > 0.4 ? 'sorpresa' : 'enojado', brazos: br, inclina: 4 * say, alto: 0.02 * say }, t, 1));
    const h = manoMundo(P, br); megafono.visible = u > 0.3; megafono.position.set(h.x - 0.3, h.y - 0.05, h.z + 0.05);
    ONDAS.forEach((m, i) => { const v = ((t * 1.6 + i / 3) % 1); ver(m, u > 0.6, h.x - 0.8 - 1.6 * v, h.y - 0.05, h.z + 0.05, 0.3 + 0.9 * v, 0.3 + 0.9 * v, 1 - v); });
    CREW[1].posar(vivo({ x: DX + 1.8, y: 3.4, cara: 'neutro', brazos: 'jarras' }, t, 2));
  }
  // la tripulación da vueltas por la popa, sin oficiales
  if (t >= T.ofic - 0.35 && t < CREW_GONE) [3, 4, 5].forEach((ci, i) => { const a = t * 0.9 + i * 2.1, x = TIM[0] + 1.25 * Math.cos(a), y = TIM[1] - 1.0 + 0.7 * Math.sin(a), fase = t * 1.6 + i;
    CREW[ci].posar({ x, y, t, cara: t > T.tripu + 0.2 * i ? 'enojado' : 'neutro', piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)), ladeo: 4 * Math.sin(t * 3 + i) }); });
  [3, 4, 5].forEach((ci, i) => { const a = CREW_GONE * 0.9 + i * 2.1; puff(11 + i, t, CREW_GONE + 0.08 * i, TIM[0] + 1.25 * Math.cos(a), TIM[1] - 1.1 + 0.7 * Math.sin(a), 1.3, 1.0); });
  // los guardacostas suben a bordo: nadie; faltan los botes
  if (t >= c[4] - 0.05 && t < T.bitac) {
    const p1 = t < T.suben + 0.9 ? anda(t, c[4], T.suben + 0.9, DX - 1.7, 0.9, DX - 0.9, 1.9) : { x: DX - 0.9, y: 1.9 };
    const p2 = t < T.suben + 1.1 ? anda(t, c[4] + 0.25, T.suben + 1.1, DX - 2.0, 0.3, DX + 0.9, 1.6) : { x: DX + 0.9, y: 1.6 };
    const nadie = t > T.nadie3 - 0.1, faltan = t > T.faltan;
    G1.posar(vivo({ ...p1, cara: nadie ? 'sorpresa' : 'serio', brazos: p1.brazos || (faltan ? 'senala' : nadie ? ARRIBA : 'quieto'), alto: (p1.alto || 0) + hop(t, T.nadie3 - 0.1, 0.12, 0.3) }, t, 1));
    G2.posar(vivo({ ...p2, cara: nadie ? 'sorpresa' : 'serio', brazos: p2.brazos || (nadie ? mezclar(TAPA, POSES.quieto, prog(t, T.faltan, T.faltan + 0.4)) : 'quieto'), alto: (p2.alto || 0) + hop(t, T.nadie3, 0.12, 0.3), ladeo: nadie ? 8 * Math.sin(t * 2.2) : 0 }, t, 2));
    signo(EX[1], t > T.nadie3 && t < T.faltan ? popIn(t, T.nadie3, T.faltan) : 0, G2, 0.5);
    signo(Q[2], t > T.botes ? popIn(t, T.botes, T.bitac + 0.2) : 0, G1, -0.5);
  }
}

function faro(t, on) {
  gF.visible = on; if (!on) return;
  gLejos.position.x = FX + 9 - 0.25 * t; gLejos.rotation.x = 0.02 * Math.sin(t * 1.2);
  const ear = prog(t, T.guarda, T.guarda + 0.35), sosp = prog(t, T.algo - 0.1, T.algo + 0.3);
  KP.posar(vivo({ x: FX + 0.1, y: 2.6, cara: t > T.algo ? 'serio' : t > T.anclas - 0.2 ? 'sorpresa' : 'normal', brazos: sosp > 0 ? mezclar(OREJA, POSES.jarras, sosp) : mezclar(POSES.quieto, OREJA, ear),
    inclina: 6 * ear * (1 - sosp), ladeo: t > T.algo ? 9 * Math.sin(t * 2.5) : 0, alto: hop(t, T.anclas - 0.1, 0.12, 0.3) }, t, 4));
  ver(anclaS, t > T.anclas - 0.1 && t < T.algo, ...toBl(KP.punto(0.6, 2.6)), 0.7 * popIn(t, T.anclas - 0.1, T.algo));
  signo(Q[2], t > T.algo + 0.1 ? popIn(t, T.algo + 0.1, c[3] + 2.0) : 0, KP, -0.5);
}

function camarote(t, on) {
  gC.visible = on; if (!on) return;
  VAPOR.forEach((m, i) => { const u = (t * 0.55 + i / 8) % 1, sobreOlla = i < 5;
    ver(m, true, (sobreOlla ? ESX - 0.25 : MX - 0.8 + (i - 5) * 0.8) + 0.08 * Math.sin(t * 3 + i), sobreOlla ? ESY : MY - 0.35, (sobreOlla ? 1.5 : mesaZ + 0.15) + 0.6 * u, 0.25 + 0.4 * u, 0.25 + 0.4 * u, 0.55 * (1 - u)); });
  const t0 = T.cocina - 1.2, mueve1 = t > t0, mueve2 = t > t0 + 0.2;
  const p1 = mueve1 ? anda(t, t0, T.cocina + 0.1, CX - 2.3, 3.4, MX - 1.2, 1.4) : { x: CX - 2.3, y: 3.4 };
  const p2 = mueve2 ? anda(t, t0 + 0.2, T.cocina + 0.3, CX - 0.9, 3.0, MX + 1.3, 1.5) : { x: CX - 0.9, y: 3.0 };
  const raro = t > T.raro, comida = t > T.comida;
  G1.posar(vivo({ ...p1, cara: comida ? 'sorpresa' : t > T.instr ? 'serio' : 'triste', brazos: p1.brazos || (comida ? mezclar(POSES.quieto, ARRIBA, prog(t, T.comida, T.comida + 0.3)) : t < t0 ? 'senala' : 'quieto'), alto: (p1.alto || 0) + hop(t, T.comida + 0.1, 0.12, 0.3) }, t, 1));
  G2.posar(vivo({ ...p2, cara: raro ? 'sorpresa' : 'serio', brazos: p2.brazos || (t > T.sentar - 0.2 ? TAPA : raro ? ARRIBA : ENCOGE), alto: (p2.alto || 0) + hop(t, T.raro, 0.12, 0.3), ladeo: t > T.sentar ? 7 * Math.sin(t * 3) : 0 }, t, 2));
  signo(Q[2], t > T.bitac + 0.3 && t < t0 ? popIn(t, T.bitac + 0.3, t0) : 0, G1, -0.5);
  signo(EX[1], raro && t < T.comida ? popIn(t, T.raro, T.comida) : 0, G2, 0.5);
  signo(Q[3], t > T.sentar ? popIn(t, T.sentar, c[6]) : 0, G2, 0.5);
}

function oficina(t, on) {
  gO.visible = on; if (!on) return;
  const o1 = t < c[8], idx = !o1 ? 3 : t < T.pirat ? -1 : t < T.motin ? 0 : t < T.huracan ? 1 : t < T.contra ? 2 : 3;
  const pc = [T.pirat, T.motin, T.huracan, T.contra];
  ICONOS.forEach((m, i) => { m.visible = i <= idx; m.scale.setScalar(Math.max(o1 ? back(lin(t, pc[i] - 0.05, pc[i] + 0.25)) : 1, 0.01)); });
  const shrug = prog(t, T.nada + 0.1, T.nada + 0.45);
  I1.posar(vivo({ x: EX0 - 0.95, y: EY + 0.95, cara: o1 ? (t > T.pirat ? 'serio' : 'normal') : t > T.cerro ? 'triste' : 'serio', brazos: o1 ? 'jarras' : mezclar(POSES.quieto, ENCOGE, shrug), alto: hop(t, T.motin, 0.08) + hop(t, T.contra, 0.08) }, t, 1));
  I2.posar(vivo({ x: EX0 + 0.1, y: EY + 1.05, cara: o1 ? (t > T.pirat ? 'sorpresa' : 'neutro') : 'triste', brazos: o1 ? (t > T.huracan ? TAPA : 'quieto') : mezclar(POSES.quieto, ENCOGE, shrug), alto: hop(t, T.pirat, 0.1) + hop(t, T.huracan, 0.1) }, t, 2));
  const pt = o1 ? (idx >= 0 ? 1 : 0) : 0;
  I3.posar(vivo({ x: PZ[0] + 1.6, y: OF - 1.3, cara: o1 ? 'serio' : 'neutro', brazos: pt ? SENALA_IZQ : (o1 ? 'quieto' : ENCOGE), ladeo: o1 ? 5 * Math.sin(t * 4) : 0 }, t, 3));
  signo(Q[2], !o1 && t > T.nada + 0.2 ? popIn(t, T.nada + 0.2, T.cerro) : 0, I1, -0.5);
  signo(Q[3], !o1 && t > T.nada + 0.4 ? popIn(t, T.nada + 0.4, T.cerro) : 0, I2, 0.5);
  signo(Q[4], o1 && t > c[7] + 0.3 && t < T.pirat ? popIn(t, c[7] + 0.3, T.pirat) : 0, I1, -0.5);
  const s = back(lin(t, T.cerro - 0.12, T.cerro + 0.12));
  sello.visible = !o1 && t > T.cerro - 0.12; sello.position.set(EX0 - 0.45, EY - 0.1, escZ + 0.05 + 0.6 * (1 - Math.min(s, 1))); sello.rotation.z = 0.15 - 0.1;
}

k.run(t => {
  TODOS.forEach(p => p.posar(oculto));
  [...Q, ...EX, anclaS, ...ONDAS, ...VAPOR].forEach(m => { m.visible = false; }); PUFF.forEach(l => l.forEach(m => { m.visible = false; }));
  megafono.visible = false;
  const x = camera.position.x;
  playa(t, Math.abs(x) < 42); cubierta(t, Math.abs(x - DX) < 15); faro(t, Math.abs(x - FX) < 15); camarote(t, Math.abs(x - CX) < 15); oficina(t, Math.abs(x - OX) < 15);
});
