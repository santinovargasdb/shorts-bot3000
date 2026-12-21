// "Los GATOS del pueblo bailaban hasta morir… y la fábrica sabía por qué" (misterios, lote l2d-1).
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Decorados, lado a lado en x:
//   BAHÍA (0): el muelle del pueblo de pescadores (casas de madera a la izquierda, x < -4; el agua a la derecha, x > 2),
//              los botes, las redes, la mesa de los médicos; al fondo, cruzando la bahía, la fábrica con chimeneas y el
//              caño que larga agua al mar; a la derecha, el río y otro pueblo.
//   LABORATORIO (60): el cuarto del médico de la fábrica, con las jaulas de los gatos (398, 399, 400).
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, back, popIn, hop, vivo, camina, habla, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ, SOPLA } from '/lib/look2d_kit.js';

const k = await montar('minamata');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(31), entre = (a, b) => a + (b - a) * azar();
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const LX = 60;                 // laboratorio
const AG = -0.45;              // nivel del agua (el muelle está en z = 0)

// ---------- tiempos ----------
const pescT = at('pescadores'), bailT = at('bailar'), morT = at('morian');
const avisoT = at('aviso', c[1]);
const cuervT = at('cuervos', c[2]), pecesT = at('peces', c[2]), flotT = at('flotaban', c[2]);
const ninaT = at('nina', c[3]), caminT = at('caminar', c[3]), hablarT = at('hablar', c[3]);
const hermT = at('hermana', c[4]), decT = at('decenas', c[4]);
const fabT = at('fabrica', c[5]), tiraT = at('tira', c[5]), marT = at('mar', c[5]);
const culpaT = at('culpa', c[6]);
const frenT = at('frenar', c[7]), mueveT = at('mueve', c[7]), rioT = at('rio', c[7]), venT = at('veneno', c[7]), otrosT = at('otros', c[7]);
const analT = at('analizan', c[8]), mercT = at('mercurio', c[8]), barroT = at('barro', c[8]), peloT = at('pelo', c[8]);
const pruebaT = at('prueba', c[9]), adentroT = at('adentro', c[9]);
const propioT = at('propio', c[10]), comidaT = at('comida', c[10]), aguaT = at('agua', c[10]);
const cuatroT = at('cuatrocientos', c[11]), bail2T = at('bailar', c[11]);
const ordT = at('ordeno', c[12]), callT = at('callo', c[12]);
const siguioT = at('siguio', c[13]), nueveT = at('nueve', c[13]);
const merc2T = at('mercurio', c[14]), pasabaT = at('pasaba', c[14]), juntT = at('juntaba', c[14]), comiaT = at('comia', c[14]);
const baldeT = at('balde', c[15]), gotT = at('gotera', c[15]), cadaT = at('cada', c[15]), gotasT = at('gotas', c[15]);
const gatos3T = at('gatos', c[16]), diasT = at('dias', c[16]), llenT = at('llenaban', c[16]);
const govT = at('gobierno', c[17]), recT = at('reconocio', c[17]);
const avisT = at('avisando', c[18]);

// ---------- materiales ----------
const [piedraPiso, tablas] = await Promise.all([L.pbr('cobblestone_01', 0.55, [1.15, 1.05, 0.95]), L.pbr('brown_planks_05', 0.6, [1.25, 1.1, 0.95])]);
await L.cargarPiezas();
const CE = 1, BE = 1;   // objetos dibujados acá (los .glb salían negros en la laptop de render)
const blanco = toon([0.96, 0.95, 0.92], 0.82), negro = toon([0.08, 0.08, 0.10], 0.75), gris = toon([0.58, 0.60, 0.63], 0.74), grisOsc = toon([0.27, 0.28, 0.32], 0.74);
const madera = toon([0.70, 0.47, 0.25], 0.74), maderaOsc = toon([0.38, 0.24, 0.13], 0.74), maderaCasa = toon([0.48, 0.31, 0.18], 0.80);
const rojo = toon([0.84, 0.15, 0.12], 0.74), amarillo = toon([0.98, 0.80, 0.16], 0.80), naranja = toon([0.95, 0.52, 0.14], 0.76), rosa = toon([0.98, 0.60, 0.66], 0.8);
const azulBote = toon([0.16, 0.38, 0.70], 0.76), verde = toon([0.24, 0.56, 0.28], 0.76), shoji = toon([0.97, 0.93, 0.80], 0.86), teja = toon([0.24, 0.29, 0.38], 0.72);
const piedra = toon([0.55, 0.53, 0.50], 0.78), arena = toon([0.86, 0.78, 0.58], 0.82), pastoLejos = toon([0.46, 0.60, 0.32], 0.85), monte = toon([0.30, 0.48, 0.30], 0.82);
const agua = toon([0.10, 0.44, 0.64], 0.9), aguaClara = toon([0.30, 0.66, 0.82], 0.9), plata = toon([0.72, 0.78, 0.84], 0.78), barroM = toon([0.36, 0.27, 0.18], 0.8);
const chapa = toon([0.62, 0.66, 0.70], 0.72), ladrillo = toon([0.66, 0.30, 0.20], 0.76), oxido = toon([0.60, 0.33, 0.18], 0.72), grisFab = toon([0.74, 0.74, 0.72], 0.78);
const paredLab = toon([0.74, 0.84, 0.76], 0.86), pisoLab = toon([0.78, 0.70, 0.56], 0.84), cielo = plano([0.62, 0.84, 0.98]);

const fx = efectos(L), { lienzo, bolaTex, cruzTex, figura, ver } = fx;
const letra = (txt, fondo, color, px = 60) => lienzo(128, 128, g => { g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fillStyle = fondo; g.fill(); g.lineWidth = 9; g.strokeStyle = '#181420'; g.stroke();
  g.font = `800 ${px}px Montserrat`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 68); });
const hgTex = letra('Hg', '#9aa0aa', '#ffffff', 58);
const pregTex = lienzo(128, 128, g => { g.font = '800 112px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = '#181420'; g.strokeText('?', 64, 70); g.fillStyle = '#ffd23a'; g.fillText('?', 64, 70); });
const notaTex = lienzo(128, 128, g => { g.font = '800 100px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#181420'; g.strokeText('!', 64, 70); g.fillStyle = '#ff4a3a'; g.fillText('!', 64, 70); });
const gotaTex = lienzo(64, 96, g => { g.beginPath(); g.moveTo(32, 6); g.bezierCurveTo(44, 34, 58, 52, 58, 66); g.arc(32, 66, 26, 0, Math.PI); g.bezierCurveTo(6, 52, 20, 34, 32, 6); g.closePath(); g.fillStyle = '#7fd0ff'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#181420'; g.stroke(); });
const redTex = lienzo(512, 256, g => { g.strokeStyle = 'rgba(70,60,45,0.95)'; g.lineWidth = 4; for (let x = -256; x < 768; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 140, 256); g.stroke(); g.beginPath(); g.moveTo(x + 140, 0); g.lineTo(x, 256); g.stroke(); }
  g.lineWidth = 10; g.strokeStyle = '#5a4630'; g.beginPath(); g.moveTo(0, 6); g.lineTo(512, 6); g.stroke(); });
const esf = (r, mat, padre, loc = [0, 0, 0], seg = 16) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat); m.castShadow = true; m.position.set(...loc); padre.add(m); return m; };
const EJE_Z = V3(0, 0, 1);
function barra(a, b, th, mat, padre) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(th / 2, th / 2, d.length(), 10).rotateX(Math.PI / 2), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(EJE_Z, d.normalize()); m.castShadow = true; padre.add(m); return m; }
const cono = (r, h, mat, padre, loc, seg = 10) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg).rotateX(Math.PI / 2), mat); m.position.set(...loc); m.castShadow = true; padre.add(m); return m; };

// ---------- objetos (dibujados acá: cajón, barril, balde, cajón militar) ----------
const maderaC = toon([0.78, 0.55, 0.30], 0.74), maderaCO = toon([0.50, 0.32, 0.17], 0.74), aro = toon([0.30, 0.30, 0.33], 0.7), verdeM = toon([0.30, 0.38, 0.22], 0.76);
function obj(id, loc, rot = 0, e = 1, padre) {
  const g = new THREE.Group(); g.position.set(...loc); g.rotation.z = rot; g.scale.setScalar(e); padre.add(g);
  if (id === 'cajon' || id === 'militar') { const w = id === 'cajon' ? 0.74 : 1.0, d = id === 'cajon' ? 0.74 : 0.55, h = id === 'cajon' ? 0.7 : 0.5, m = id === 'cajon' ? maderaC : verdeM, o = id === 'cajon' ? maderaCO : grisOsc;
    caja([w, d, h], [0, 0, h / 2], m, [0, 0, 0], g);
    for (const s of [-1, 1]) { caja([w + 0.02, 0.05, 0.08], [0, s * d / 2, 0.06], o, [0, 0, 0], g); caja([w + 0.02, 0.05, 0.08], [0, s * d / 2, h - 0.06], o, [0, 0, 0], g);
      caja([0.08, 0.05, h], [s * (w / 2 - 0.04), -d / 2 - 0.005, h / 2], o, [0, 0, 0], g); caja([0.05, 0.08, h], [s * w / 2, 0, h / 2], o, [0, 0, 0], g); }
    if (id === 'cajon') caja([0.07, 0.04, Math.hypot(w, h) * 0.86], [0, -d / 2 - 0.02, h / 2], o, [0, Math.atan2(w, h), 0], g);
    else { caja([0.3, 0.02, 0.12], [0, -d / 2 - 0.02, h * 0.55], toon([0.85, 0.82, 0.62], 0.8), [0, 0, 0], g); }
  } else if (id === 'barril') { cil(0.3, 0.9, [0, 0, 0.45], toon([0.62, 0.38, 0.20], 0.74), 18, g); for (const z of [0.1, 0.45, 0.8]) cil(0.315, 0.06, [0, 0, z], aro, 18, g); cil(0.27, 0.02, [0, 0, 0.905], maderaCO, 18, g);
  } else if (id === 'balde') { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.42, 18, 1, true).rotateX(Math.PI / 2), maderaC); m.material = maderaC; m.position.z = 0.21; m.castShadow = true; g.add(m);
    const adentro = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.41, 18, 1, true).rotateX(Math.PI / 2), toon([0.40, 0.26, 0.14], 0.8)); adentro.material.side = THREE.BackSide; adentro.position.z = 0.21; g.add(adentro);
    cil(0.16, 0.02, [0, 0, 0.01], maderaCO, 18, g); for (const z of [0.08, 0.34]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.17 + z * 0.08, 0.012, 6, 24), aro); a.position.z = z; g.add(a); }
    const asa = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.01, 6, 24, Math.PI).rotateX(Math.PI / 2), aro); asa.position.z = 0.42; g.add(asa); }
  return g;
}
// ---------- animales (geometría simple, a dos tonos) ----------
/** Gato de perfil (la cabeza hacia -x, mira a la cámara). */
function gato(padre, col, oreja = col, panza = blanco) {
  const g = new THREE.Group(); padre.add(g); const cu = new THREE.Group(); g.add(cu);
  const cuerpo = esf(1, col, cu, [0, 0, 0.36], 20); cuerpo.scale.set(0.30, 0.15, 0.15);
  const pz = esf(1, panza, cu, [-0.06, -0.06, 0.32], 14); pz.scale.set(0.2, 0.1, 0.1);
  const patas = [];
  for (const sx of [-0.19, 0.18]) for (const sy of [-0.07, 0.07]) { const p = new THREE.Group(); p.position.set(sx, sy, 0.32); cu.add(p); cil(0.034, 0.32, [0, 0, -0.16], col, 8, p); esf(0.042, panza, p, [0, -0.01, -0.31], 8); patas.push(p); }
  const cab = new THREE.Group(); cab.position.set(-0.30, 0, 0.55); cu.add(cab);
  esf(0.135, col, cab, [0, 0, 0], 20);
  for (const s of [-1, 1]) { cono(0.05, 0.1, oreja, cab, [s * 0.075, 0, 0.13], 4); cono(0.028, 0.06, rosa, cab, [s * 0.075, -0.02, 0.12], 4); }
  const ojos = [-1, 1].map(s => { const o = new THREE.Group(); o.position.set(s * 0.05, -0.115, 0.025); cab.add(o); esf(0.032, blanco, o, [0, 0, 0], 10); esf(0.02, negro, o, [0, -0.018, 0], 8); return o; });
  esf(0.02, rosa, cab, [0, -0.135, -0.02], 8); const hocico = esf(1, panza, cab, [0, -0.11, -0.055], 10); hocico.scale.set(0.055, 0.035, 0.035);
  for (const s of [-1, 1]) for (const a of [-0.18, 0.15]) caja([0.14, 0.006, 0.006], [s * 0.12, -0.12, -0.04], negro, [0, s * a, 0], cab);
  const cola = new THREE.Group(); cola.position.set(0.28, 0, 0.42); cu.add(cola);
  cola.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.14, 0, 0.12), V3(0.18, 0, 0.32), V3(0.12, 0, 0.42)]), 16, 0.032, 8), col));
  return { g, cu, cab, cola, patas, ojos };
}
/** Posa un gato: baila (0..1), muerto (0..1), come (0..1). */
function posarGato(G, { x, y, z = 0, giro = 0, baila = 0, muerto = 0, come = 0, t, f = 0, s = 1, espejo = false }) {
  G.g.visible = true; G.g.position.set(x, y, z); G.g.rotation.set(-muerto * rad(84), 0, giro); G.g.scale.set(espejo ? -s : s, s, s);
  const b = baila * (1 - muerto), w = t * 13 + f;
  G.cu.position.z = b * 0.17 * Math.abs(Math.sin(t * 8.5 + f)) + (1 - muerto) * 0.006 * Math.sin(t * 3 + f);
  G.cu.rotation.set(b * 0.45 * Math.sin(w), -b * 0.25 * Math.sin(t * 6 + f), b * 0.7 * Math.sin(t * 5.1 + f));
  G.cab.rotation.set(b * 0.5 * Math.sin(t * 17 + f) + come * (0.35 + 0.1 * Math.sin(t * 9)), b * 0.4 * Math.sin(t * 11 + f) + 0.15 * Math.sin(t * 1.3 + f) * (1 - b), 0);
  G.cab.position.z = 0.55 - come * 0.12; G.cab.position.x = -0.30 - come * 0.06;
  G.patas.forEach((p, i) => { p.rotation.y = b * 0.9 * Math.sin(t * 15 + i * 1.7 + f) + muerto * (i % 2 ? 0.5 : -0.5); });
  G.cola.rotation.y = 0.3 * Math.sin(t * 2.2 + f) + b * 0.8 * Math.sin(t * 19 + f);
  G.ojos.forEach(o => o.scale.setScalar(1 + 0.35 * b));
}
/** Cuervo (negro, pico amarillo). */
function cuervo(padre) {
  const g = new THREE.Group(); padre.add(g); const neg = toon([0.10, 0.10, 0.14], 0.7);
  const cu = esf(1, neg, g, [0, 0, 0], 14); cu.scale.set(0.24, 0.1, 0.11); esf(0.085, neg, g, [-0.22, 0, 0.07], 12); cono(0.035, 0.12, amarillo, g, [-0.33, 0, 0.06], 6).rotation.y = rad(-90);
  esf(0.018, blanco, g, [-0.25, -0.07, 0.1], 6); caja([0.16, 0.05, 0.02], [0.26, 0, 0.02], neg, [0, rad(-10), 0], g);
  const alas = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(0, s * 0.06, 0.06); g.add(a); caja([0.3, 0.34, 0.025], [0, s * 0.17, 0], neg, [0, 0, 0], a); return a; });
  return { g, alas };
}
/** Pez plateado. */
function pez(padre, col = plata, tam = 1) {
  const g = new THREE.Group(); padre.add(g); g.scale.setScalar(tam);
  const cu = esf(1, col, g, [0, 0, 0], 14); cu.scale.set(0.2, 0.06, 0.085); esf(1, blanco, g, [0, 0, -0.03], 10).scale.set(0.16, 0.055, 0.05);
  const cola = cono(0.07, 0.12, col, g, [0.22, 0, 0], 4); cola.rotation.y = rad(-90); cola.scale.set(1, 0.3, 1);
  esf(0.018, negro, g, [-0.12, -0.05, 0.02], 6); return g;
}

// ============================== BAHÍA ==============================
const gBahia = en(new THREE.Group()); mundo.add(gBahia);
caja([60, 200, 0.4], [-28, 60, -0.2], piedraPiso);                           // el pueblo y el muelle (x < 1.8)
caja([0.6, 120, 1.0], [2.05, 30, -0.5], piedra);                              // el borde de piedra del muelle
for (let y = -20; y < 80; y += 0.9) caja([0.62, 0.04, 0.95], [2.06, y, -0.5], toon([0.45, 0.43, 0.40], 0.78));
caja([400, 400, 0.1], [200, 60, AG - 0.05], agua);                            // el mar
const olas = [];
for (let i = 0; i < 70; i++) { const m = caja([entre(0.6, 1.8), 0.08, 0.012], [entre(2.6, 30), entre(-12, 30), AG + 0.006], aguaClara); olas.push({ m, x0: m.position.x, f: entre(0, 9) }); }
// la costa de enfrente (la fábrica) y los cerros
for (const [cx, w] of [[5.15, 50.3], [67.45, 65.1]]) { caja([w, 60, 0.7], [cx, 58, -0.15], pastoLejos); caja([w, 0.8, 0.9], [cx, 28.2, -0.3], piedra); }
for (const [x, y, r] of [[-10, 90, 26], [20, 100, 30], [55, 95, 28], [85, 80, 24], [-40, 85, 22]]) { const m = esf(r, monte, gBahia, [x, y, -r * 0.45], 24); m.scale.z = 0.6; }
// la costa de la derecha: el río y el otro pueblo
caja([60, 34, 0.7], [62, 4, -0.15], pastoLejos); caja([0.8, 34, 0.9], [32.2, 4, -0.3], piedra);
const RIO = V3(30.3, 24.5, AG);                                                     // la boca del río (entre la costa de enfrente y la derecha)
caja([4.6, 40, 0.1], [RIO.x + 2.6, 46, AG - 0.04], agua);
// ---- casas de madera del pueblo ----
function casa(x, y, w, d, h) {                     // el frente mira a +x (a la calle del muelle)
  caja([w, d, h], [x, y, h / 2], maderaCasa); caja([w + 0.1, d + 0.1, 0.35], [x, y, 0.17], piedra);
  for (let yy = y - d / 2 + 0.25; yy < y + d / 2; yy += 0.5) caja([0.05, 0.06, h - 0.4], [x + w / 2 + 0.02, yy, h / 2 + 0.15], maderaOsc);
  for (let yy = y - d / 2 + 0.25; yy < y + d / 2; yy += 0.5) caja([w - 0.1, 0.05, h - 0.4], [x, y - d / 2 - 0.02, h / 2 + 0.15], maderaOsc);
  const xf = x + w / 2 + 0.05;
  caja([0.08, 1.8, 1.9], [xf, y - 0.6, 1.15], shoji); for (const dz of [-0.6, 0, 0.6]) caja([0.1, 1.82, 0.05], [xf + 0.01, y - 0.6, 1.15 + dz], maderaOsc);
  for (const dy of [-0.9, -0.3, 0.3]) caja([0.1, 0.05, 1.92], [xf + 0.01, y - 0.6 + dy, 1.15], maderaOsc);
  caja([0.08, 1.2, 0.8], [xf, y + 1.2, 1.7], shoji); caja([0.1, 1.22, 0.05], [xf + 0.01, y + 1.2, 1.7], maderaOsc); caja([0.1, 0.05, 0.82], [xf + 0.01, y + 1.2, 1.7], maderaOsc);
  caja([0.6, d + 0.6, 0.1], [xf + 0.25, y, 2.2], teja, [0, rad(18), 0]);                         // alerito
  const sube = w * 0.36, largo = Math.hypot(w / 2 + 0.5, sube), ang = Math.atan2(sube, w / 2 + 0.5);
  for (const s of [-1, 1]) caja([largo, d + 0.9, 0.16], [x + s * (w / 4 + 0.12), y, h + sube / 2 + 0.05], teja, [0, s * ang, 0]);
  caja([0.3, d + 1.0, 0.25], [x, y, h + sube + 0.08], grisOsc);
  for (const yy of [y - d / 2 - 0.01, y + d / 2 + 0.01]) { const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([x - w / 2, yy, h, x + w / 2, yy, h, x, yy, h + sube], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, -1, 0, 0, -1, 0, 0, -1, 0], 3)); const m = new THREE.Mesh(g, maderaCasa); m.material.side = THREE.DoubleSide; gBahia.add(m); }
}
for (const [y, h] of [[-9, 3.0], [-2.5, 3.3], [4, 2.9], [10.5, 3.2], [17, 3.0], [23.5, 3.4], [30, 3.0]]) casa(-6.6, y, 5, 5.6, h);
// faroles de papel colgando de los aleros
const faroles = [];
for (const y of [-5.8, 0.8, 7.2, 13.8, 20.3]) { const f = new THREE.Group(); f.position.set(-3.7, y, 2.25); gBahia.add(f); barra([0, 0, 0.25], [0, 0, 0], 0.02, negro, f); const b = esf(1, rojo, f, [0, 0, -0.18], 14); b.scale.set(0.16, 0.16, 0.22); caja([0.18, 0.18, 0.04], [0, 0, -0.42], negro, [0, 0, 0], f); faroles.push(f); }
// redes colgadas a secar
const RED = V3(-2.0, 13.4, 0);
for (const dx of [-1.8, 1.8]) caja([0.12, 0.12, 2.6], [RED.x + dx, RED.y, 1.3], maderaOsc); caja([3.9, 0.1, 0.1], [RED.x, RED.y, 2.55], maderaOsc);
const red = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.9).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: redTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); red.position.set(RED.x, RED.y, 1.55); gBahia.add(red);
for (const [x, y] of [[-1.0, 12.9], [-2.9, 12.9]]) { const b = esf(0.12, naranja, gBahia, [x, y, 0.9], 10); }           // boyas
// cajones, barriles y canastos del muelle
obj('cajon', [-0.9, 1.4, 0], 0.1, 1, gBahia); obj('cajon', [-1.5, 2.05, 0], -0.25, 1, gBahia); obj('cajon', [-1.2, 1.7, 0.7], 0.4, 1, gBahia);
obj('barril', [-3.0, 8.0, 0], 0.4, 1, gBahia); obj('barril', [-3.4, 8.7, 0], 1.2, 1, gBahia); obj('cajon', [0.9, 16.5, 0], 0.3, 1, gBahia);
obj('barril', [1.2, -4, 0], 0.7, 1, gBahia); obj('cajon', [-2.8, -3.0, 0], 0.2, 1, gBahia);
// el cajón de pescado (abierto, con peces arriba): para la gata que come
const CP = V3(-0.35, 5.2, 0);
caja([0.9, 0.6, 0.08], [CP.x, CP.y, 0.04], madera); for (const s of [-1, 1]) { caja([0.9, 0.06, 0.2], [CP.x, CP.y + s * 0.3, 0.14], madera); caja([0.06, 0.6, 0.2], [CP.x + s * 0.45, CP.y, 0.14], madera); }
for (let i = 0; i < 7; i++) { const p = pez(gBahia, plata, 0.9); p.position.set(CP.x - 0.3 + (i % 4) * 0.2, CP.y - 0.12 + Math.floor(i / 4) * 0.22, 0.27); p.rotation.z = entre(-0.4, 0.4); }
// el muelle de madera que entra al agua y los botes
for (let x = 2.4; x < 11; x += 1.6) for (const s of [-1, 1]) cil(0.1, 1.6, [x, 6 + s * 0.95, -0.7], maderaOsc, 8);
caja([8.8, 2.2, 0.16], [6.6, 6, -0.02], tablas);
function bote(x, y, casco, franja) {
  const g = new THREE.Group(); g.position.set(x, y, AG); gBahia.add(g); en(g);
  caja([3.0, 1.1, 0.45], [0, 0, 0.12], casco); caja([0.9, 0.8, 0.45], [-1.75, 0, 0.12], casco, [0, 0, rad(45)]);
  for (const s of [-1, 1]) caja([3.4, 0.08, 0.14], [-0.2, s * 0.56, 0.36], franja);
  caja([3.0, 0.9, 0.05], [0, 0, 0.33], madera); caja([0.9, 0.8, 0.7], [0.7, 0, 0.7], blanco); caja([1.05, 0.95, 0.08], [0.7, 0, 1.08], franja);
  caja([0.5, 0.06, 0.3], [0.7, -0.41, 0.8], toon([0.30, 0.52, 0.70], 0.8));
  cil(0.045, 2.6, [-0.6, 0, 1.6], maderaOsc, 8); cable([-0.6, 0, 2.8], [1.4, 0, 0.4], 0.05, 0.01); cable([-0.6, 0, 2.8], [-2.0, 0, 0.4], 0.05, 0.01);
  const ban = caja([0.5, 0.02, 0.3], [-0.35, 0, 2.7], rojo);
  en(gBahia); return { g, ban, f: entre(0, 9) };
}
const botes = [bote(5.2, 2.2, blanco, azulBote), bote(7.2, 9.9, toon([0.95, 0.88, 0.62], 0.8), rojo), bote(14, 4, blanco, verde), bote(10, 15, blanco, rojo)];
// ---- la fábrica (cruzando la bahía) ----
const FB = V3(16, 36, 0.2);
caja([12, 8, 6], [FB.x, FB.y, 3], grisFab); caja([12.2, 8.2, 0.4], [FB.x, FB.y, 6.1], grisOsc);
for (let x = -5; x <= 5; x += 2) { caja([1.1, 0.1, 1.2], [FB.x + x, FB.y - 4.03, 4.4], toon([0.22, 0.34, 0.46], 0.8)); caja([1.1, 0.1, 1.2], [FB.x + x, FB.y - 4.03, 2.2], toon([0.22, 0.34, 0.46], 0.8)); }
caja([7, 6, 8], [FB.x + 9, FB.y + 3, 4], chapa); for (let x = -3.2; x <= 3.2; x += 0.4) caja([0.08, 0.08, 7.8], [FB.x + 9 + x, FB.y - 0.03, 4], toon([0.48, 0.52, 0.56], 0.72));
caja([6, 5, 4], [FB.x - 8.5, FB.y + 1, 2], ladrillo);
for (const [dx, dy] of [[-8.5, 1], [9, 3]]) { cil(1.4, 3.5, [FB.x + dx + 1, FB.y + dy, 1.75], gris, 20); cil(1.45, 0.2, [FB.x + dx + 1, FB.y + dy, 3.5], grisOsc, 20); }
caja([7.5, 0.15, 1.3], [FB.x, FB.y - 4.1, 5.3], blanco); texto('CHISSO', 0.9, '#b5231d').position.set(FB.x, FB.y - 4.2, 5.3);
const chimeneas = [[FB.x - 3, FB.y + 2], [FB.x + 2, FB.y + 2.5], [FB.x + 6.5, FB.y + 6]];
for (const [x, y] of chimeneas) { cil(0.75, 15, [x, y, 7.5], ladrillo, 18); for (const z of [11, 13.5]) cil(0.78, 0.7, [x, y, z], blanco, 18); cil(0.85, 0.3, [x, y, 15], grisOsc, 18); }
const humos = Array.from({ length: 24 }, (_, i) => ({ m: figura(bolaTex, [0.55, 0.55, 0.58]), ch: i % 3, f: i / 8 }));
// el caño: sale de la fábrica, baja por la costa y larga el agua (gira hacia el río en el segundo 'mueve')
const CA = V3(FB.x - 5, 30.2, 0.6);                                                   // el codo, sobre la costa
barra([FB.x - 5, FB.y - 4, 1.2], [CA.x, CA.y, CA.z + 0.6], 0.7, oxido, gBahia);
const canio = new THREE.Group(); canio.position.copy(CA); gBahia.add(canio);
barra([0, 0, 0.6], [0, -3.2, 0.1], 0.7, oxido, canio); cil(0.45, 0.3, [0, -3.25, 0.1], grisOsc, 14, canio).rotation.x = Math.PI / 2;
for (const yy of [-1, -2.2]) { barra([0, yy, -1.2], [0, yy, 0.3], 0.14, grisOsc, canio); }
// la extensión del caño hasta la boca del río (crece en 'mueve')
const ext = new THREE.Group(); ext.position.set(CA.x, 28.9, 0.75); gBahia.add(ext); barra([0, 0, 0], [1, 0, 0], 0.6, oxido, ext);
const EXL = 30.4 - CA.x, codo = new THREE.Group(); codo.position.set(30.4, 28.9, 0.75); gBahia.add(codo);
barra([0, 0, 0], [0, -1.6, -0.55], 0.6, oxido, codo); cil(0.4, 0.28, [0, -1.65, -0.57], grisOsc, 14, codo).rotation.x = Math.PI / 2;
for (let x = CA.x + 2; x < 30; x += 3) caja([0.12, 0.12, 0.8], [x, 28.9, 0.4], grisOsc);
let alRio = false;
const BOCA = () => alRio ? codo.localToWorld(V3(0, -1.85, -0.6)) : canio.localToWorld(V3(0, -3.45, 0.05));   // en coordenadas de three
const chorro = Array.from({ length: 22 }, (_, i) => ({ m: figura(bolaTex, [0.50, 0.44, 0.34]), f: i / 22 }));
const manchas = Array.from({ length: 18 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.20, 0.20, 0.17), transparent: true, opacity: 0.42, depthWrite: false })); m.renderOrder = 3; gBahia.add(m); return m; });
caja([1.6, 0.08, 0.5], [35.6, 27.6, 1.6], blanco); texto('RÍO', 0.3, '#1d4fa0').position.set(35.6, 27.55, 1.6); caja([0.08, 0.08, 1.6], [35.6, 27.65, 0.8], maderaOsc);
// el otro pueblo (a la derecha)
for (const [x, y, h] of [[35.2, 6, 2.6], [35.6, 12.5, 2.9], [35.0, 18.5, 2.7], [41, 9, 3.0], [41.5, 16, 2.8]]) casa(x, y, 3.4, 4.2, h);
// ---- la mesa de los médicos (en el muelle) ----
const ME = V3(0.4, 3.6, 0);
const gMesa = new THREE.Group(); gBahia.add(gMesa); en(gMesa);
caja([1.6, 0.8, 0.08], [ME.x, ME.y, 0.86], madera); for (const sx of [-0.7, 0.7]) for (const sy of [-0.32, 0.32]) caja([0.06, 0.06, 0.84], [ME.x + sx, ME.y + sy, 0.42], maderaOsc);
caja([0.24, 0.2, 0.04], [ME.x - 0.45, ME.y, 0.92], grisOsc); caja([0.05, 0.05, 0.34], [ME.x - 0.45, ME.y + 0.08, 1.08], grisOsc);
cil(0.035, 0.24, [ME.x - 0.45, ME.y - 0.01, 1.22], blanco, 12).rotation.x = rad(-18); cil(0.045, 0.05, [ME.x - 0.45, ME.y - 0.05, 1.35], grisOsc, 12).rotation.x = rad(-18);
caja([0.5, 0.32, 0.04], [ME.x + 0.05, ME.y - 0.1, 0.92], blanco); const pezMesa = pez(gMesa, plata, 1.0); pezMesa.position.set(ME.x + 0.05, ME.y - 0.1, 0.99);
obj('balde', [ME.x + 0.55, ME.y - 0.05, 0.9], 0, 0.55, gMesa); cil(0.1, 0.02, [ME.x + 0.55, ME.y - 0.05, 1.11], barroM, 14);
caja([0.26, 0.08, 0.05], [ME.x + 0.2, ME.y + 0.22, 0.92], madera); for (let i = 0; i < 3; i++) cil(0.018, 0.15, [ME.x + 0.12 + i * 0.08, ME.y + 0.22, 1.0], [verde, amarillo, rosa][i], 8);
en(gBahia);
// el cartel de enfermos (pizarra en el muelle)
const PZ = V3(-1.2, 10.2, 0);
const gPiz = new THREE.Group(); gBahia.add(gPiz);
for (const dx of [-0.75, 0.75]) caja([0.08, 0.08, 2.5], [PZ.x + dx, PZ.y, 1.25], maderaOsc, [0, 0, 0], gPiz);
caja([1.8, 0.07, 1.25], [PZ.x, PZ.y - 0.02, 1.85], toon([0.12, 0.30, 0.22], 0.8), [0, 0, 0], gPiz); caja([1.92, 0.09, 0.07], [PZ.x, PZ.y - 0.02, 2.5], madera, [0, 0, 0], gPiz); caja([1.92, 0.09, 0.07], [PZ.x, PZ.y - 0.02, 1.2], madera, [0, 0, 0], gPiz);
const pizCv = document.createElement('canvas'); pizCv.width = 512; pizCv.height = 340; const pizG = pizCv.getContext('2d'), pizTex = new THREE.CanvasTexture(pizCv); pizTex.colorSpace = THREE.SRGBColorSpace;
const pizMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.13).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: pizTex, transparent: true })); pizMesh.position.set(PZ.x, PZ.y - 0.065, 1.85); gPiz.add(pizMesh);
let pizN = -1; const pizarra = n => { if (n === pizN) return; pizN = n; pizG.clearRect(0, 0, 512, 340); pizG.textAlign = 'center'; pizG.fillStyle = '#ffffff'; pizG.font = '800 64px Montserrat';
  const [a, b] = typeof n === 'string' ? n.split(':') : ['ENFERMOS', String(n)]; pizG.fillText(a, 256, 92);
  pizG.fillStyle = '#ffd23a'; pizG.font = `800 ${b.length > 4 ? 110 : 190}px Montserrat`; pizG.fillText(b, 256, b.length > 4 ? 250 : 285); pizTex.needsUpdate = true; };
// el balde bajo la gotera (en el alero de la casa de y = 4)
const BA = V3(-3.55, 4.9, 0);
obj('balde', [BA.x, BA.y, 0], 0.3, 1, gBahia); const aguaBalde = cil(0.17, 0.02, [BA.x, BA.y, 0.05], aguaClara, 18);
const marcas = [0.12, 0.22, 0.32].map(z => caja([0.02, 0.012, 0.012], [BA.x, BA.y - 0.2, z], negro));
const gotas = [0, 1, 2].map(() => figura(gotaTex));
// carteles de anclaje: el diario de 1968 (cuelga en la pizarra al final)
// ---- personas ----
// (los personajes se crean más abajo, una vez para todo el episodio)

// ============================== LABORATORIO ==============================
const gLab = en(new THREE.Group()); mundo.add(gLab);
caja([10, 9, 0.2], [LX, 0.5, -0.1], pisoLab); for (let x = -4.5; x < 5; x += 0.9) caja([0.03, 9, 0.205], [LX + x, 0.5, -0.1], toon([0.62, 0.54, 0.42], 0.8));
// pared del fondo con ventanas (huecos con cielo)
const PF = 4.6;
caja([10, 0.3, 1.2], [LX, PF, 0.6], paredLab); caja([10, 0.3, 1.0], [LX, PF, 3.6], paredLab);
for (const x of [-4.2, -1.4, 1.4, 4.2]) caja([1.6, 0.3, 2.0], [LX + x, PF, 2.1], paredLab);
for (const x of [-2.8, 0, 2.8]) { caja([1.2, 0.05, 2.0], [LX + x, PF + 0.2, 2.1], cielo); caja([1.3, 0.12, 0.1], [LX + x, PF - 0.12, 1.15], blanco); caja([0.06, 0.12, 2.0], [LX + x, PF - 0.16, 2.1], blanco); caja([1.2, 0.12, 0.06], [LX + x, PF - 0.16, 2.1], blanco);
  for (const [px, py] of [[LX + x - 0.3, PF + 6], [LX + x + 0.4, PF + 9]]) { const ch = cil(0.35, 8, [px, py, 4], ladrillo, 12); } }
caja([0.3, 9, 4.2], [LX - 5, 0.5, 2.1], paredLab); caja([0.3, 9, 4.2], [LX + 5, 0.5, 2.1], paredLab); caja([10.4, 9.4, 0.3], [LX, 0.5, 4.25], blanco);
caja([10, 0.06, 0.3], [LX, PF - 0.18, 0.15], toon([0.40, 0.52, 0.42], 0.8));
// estante con frascos en la pared del fondo
caja([3.2, 0.35, 0.06], [LX + 2.6, PF - 0.3, 1.0], madera); caja([3.2, 0.35, 0.06], [LX - 2.4, PF - 0.3, 3.0], madera);
for (let i = 0; i < 6; i++) cil(0.08, 0.26, [LX + 1.3 + i * 0.5, PF - 0.3, 1.16], [verde, amarillo, rosa, blanco, azulBote, naranja][i], 12);
for (let i = 0; i < 5; i++) cil(0.07, 0.22, [LX - 3.5 + i * 0.5, PF - 0.3, 3.14], [amarillo, blanco, verde, rosa, blanco][i], 12);
// la mesada larga con las jaulas
const MY = 2.2;
caja([5.6, 1.0, 0.1], [LX, MY, 0.95], madera); for (const sx of [-2.6, 2.6]) for (const sy of [-0.4, 0.4]) caja([0.08, 0.08, 0.92], [LX + sx, MY + sy, 0.46], maderaOsc);
caja([5.4, 0.9, 0.05], [LX, MY, 0.3], maderaOsc);
const JAULAS = [-1.6, 0, 1.6].map((dx, i) => {
  const x = LX + dx, g = new THREE.Group(); gLab.add(g);
  caja([1.2, 0.8, 0.06], [x, MY, 1.03], grisOsc, [0, 0, 0], g); caja([1.2, 0.8, 0.04], [x, MY, 1.88], grisOsc, [0, 0, 0], g);
  for (let b = -0.55; b <= 0.56; b += 0.11) for (const sy of [-0.38, 0.38]) cil(0.008, 0.84, [x + b, MY + sy, 1.45], gris, 5, g);
  for (const sx of [-0.58, 0.58]) for (let b = -0.33; b <= 0.34; b += 0.11) cil(0.008, 0.84, [x + sx, MY + b, 1.45], gris, 5, g);
  caja([0.5, 0.03, 0.22], [x, MY - 0.42, 1.2], blanco, [0, 0, 0], g); texto(String(398 + i), 0.13, i === 2 ? '#b5231d' : '#181420', { padre: g }).position.set(x, MY - 0.44, 1.2);
  const plato = cil(0.12, 0.04, [x - 0.3, MY - 0.05, 1.08], blanco, 14, g);
  return { x, g, plato };
});
// la jarra con el agua de la fábrica y el plato de comida
const gJarra = new THREE.Group(); gLab.add(gJarra);
cil(0.13, 0.36, [0, 0, 0.18], toon([0.70, 0.64, 0.46], 0.82), 16, gJarra); cil(0.11, 0.2, [0, 0, 0.12], toon([0.42, 0.36, 0.24], 0.8), 16, gJarra); cil(0.06, 0.08, [0, 0, 0.4], toon([0.70, 0.64, 0.46], 0.82), 12, gJarra);
caja([0.24, 0.02, 0.14], [0, -0.135, 0.2], blanco, [0, 0, 0], gJarra); texto('FÁBRICA', 0.03, '#b5231d', { padre: gJarra }).position.set(0, -0.15, 0.2);
// la carpeta "SECRETO" y el cajón donde la guardan
const gCarp = new THREE.Group(); gLab.add(gCarp); caja([0.42, 0.04, 0.32], [0, 0, 0], amarillo, [0, 0, 0], gCarp); caja([0.34, 0.02, 0.09], [0, -0.025, 0.02], blanco, [0, 0, 0], gCarp);
texto('SECRETO', 0.05, '#b5231d', { padre: gCarp }).position.set(0, -0.04, 0.02);
obj('militar', [LX + 3.4, 0.6, 0], 0.15, 1, gLab);
const lamp = new THREE.Group(); lamp.position.set(LX, 1.6, 4.1); gLab.add(lamp); barra([0, 0, 0], [0, 0, -0.8], 0.03, negro, lamp); cono(0.34, 0.26, verde, lamp, [0, 0, -0.9], 16);
en(null);

// ============================== animales y efectos ==============================
const GA = [gato(gBahia, naranja, naranja), gato(gBahia, toon([0.92, 0.90, 0.86], 0.8), naranja), gato(gBahia, toon([0.45, 0.45, 0.50], 0.76), toon([0.45, 0.45, 0.50], 0.76)), gato(gBahia, toon([0.30, 0.24, 0.20], 0.76), toon([0.30, 0.24, 0.20], 0.76), toon([0.95, 0.92, 0.85], 0.8))];
const GL = [gato(gLab, toon([0.92, 0.90, 0.86], 0.8), naranja), gato(gLab, toon([0.45, 0.45, 0.50], 0.76)), gato(gLab, naranja, naranja)];
const cuervos = Array.from({ length: 5 }, () => { const c = cuervo(gBahia); c.g.scale.setScalar(1.5); return c; });
const PECES = Array.from({ length: 9 }, () => pez(gBahia, plata, 1.4));
const SALTAN = Array.from({ length: 4 }, () => pez(gBahia, plata, 1.6));
const HG = Array.from({ length: 14 }, () => figura(hgTex)), pregs = [0, 1, 2].map(() => figura(pregTex)), excl = [figura(notaTex), figura(notaTex)], cruces = [figura(cruzTex), figura(cruzTex)];
const plumas = Array.from({ length: 6 }, () => figura(bolaTex, [0.12, 0.12, 0.15]));

// ---------- personajes (bandos: el pueblo en colores cálidos; la empresa de traje gris) ----------
const F = personaje({ ropa: 'campesino', sombrero: 'pelo_negro', extras: ['bigote'], manos: 'mano', calzado: 'bota' });           // pescador
const F2 = personaje({ ropa: 'remera_celeste', sombrero: 'gorra_azul', manos: 'mano', calzado: 'bota' });                          // pescador joven
const M = personaje({ ropa: 'vestido_delantal', sombrero: 'pelo_rodete_marron', manos: 'mano_clara', calzado: 'zapato' });          // la madre
const N = personaje({ ropa: 'vestido', sombrero: 'pelo_largo_negro', manos: 'mano_clara', calzado: 'zapato', escala: 0.58 });       // la niña
const H = personaje({ ropa: 'vestido_verde', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato', escala: 0.52 });         // la hermana
const G = personaje({ ropa: 'traje', sombrero: 'pelo_negro', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });         // el gerente
const U1 = personaje({ ropa: 'bata', sombrero: 'pelo_negro', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });          // médicos de la universidad
const U2 = personaje({ ropa: 'bata', sombrero: 'pelo_rodete_marron', manos: 'mano_clara', calzado: 'zapato' });
const D = personaje({ ropa: 'bata', sombrero: 'pelo_gris', extras: ['anteojos', 'bigote_blanco'], manos: 'mano_clara', calzado: 'zapato' }); // médico de la fábrica
const V1 = personaje({ ropa: 'remera', sombrero: 'pelo_marron', manos: 'mano_clara', calzado: 'zapato_marron' });                    // vecinos
const V2 = personaje({ ropa: 'campesino', sombrero: 'pelo_rodete_gris', manos: 'mano', calzado: 'zapato' });
const TODOS = { F, F2, M, N, H, G, U1, U2, D, V1, V2 }; for (const n in TODOS) TODOS[n].raiz.rotation.order = 'ZYX';
const DESF = { F: 0, F2: 1.1, M: 2.2, N: 3.3, H: 4.4, G: 0.6, U1: 1.7, U2: 2.8, D: 3.9, V1: 5.0, V2: 0.3 };
const ESC = { N: 0.58, H: 0.52 };
const COME = [[[-0.27, 1.02], [-0.44, 0.62], [-0.40, 0.24]], [[0.27, 1.02], [0.50, 0.84], [0.22, 1.42]]];       // se lleva comida a la boca
const SIRVE = [[[-0.27, 1.02], [-0.44, 0.62], [-0.40, 0.24]], [[0.27, 1.02], [0.52, 0.98], [0.62, 0.92]]];       // sostiene la jarra adelante

// ---------- cámara ----------
const GX = -0.4, GY = 0.4;                         // el gato que baila al principio
const FBX = FB.x, FBY = FB.y;
k.shots([
  // 0: el gato baila en el muelle
  { t: 0, pos: [GX + 0.9, GY - 3.0, 1.25], look: [GX + 0.3, GY + 0.6, 0.85], foco: 3.0, des: 0.7 },
  { t: 1.25, pos: [GX - 0.5, GY - 1.55, 0.6], look: [GX, GY, 0.5], foco: 1.6, des: 1.6 },
  { t: bailT - 0.1, pos: [GX + 2.4, GY - 4.6, 2.1], look: [GX + 0.3, GY + 0.6, 1.0], des: 0.45 },
  { t: morT - 0.2, pos: [GX + 0.3, GY - 1.7, 0.55], look: [GX, GY, 0.3], foco: 1.75, des: 1.6 },
  // 1: solo eran el aviso: el muelle con los gatos tirados y la fábrica al fondo
  { t: c[1], pos: [0.6, -8.5, 2.4], look: [3.5, 10, 2.0], des: 0.3 },
  { t: avisoT - 0.2, pos: [3.0, -2.0, 2.3], look: [FBX - 2, FBY, 6], des: 0.35 },
  // 2: cuervos y peces
  { t: c[2], pos: [-0.6, 0.6, 1.4], look: [0.0, 5.4, 2.7], des: 0.4 },
  { t: cuervT + 0.75, pos: [0.6, 1.2, 2.0], look: [0.0, 5.6, 0.6], des: 0.45 },
  { t: pecesT - 0.1, pos: [1.6, 9.2, 2.1], look: [4.0, 13.0, AG], des: 0.5 },
  // 3: la niña que no puede caminar
  { t: c[3], pos: [-1.2, -9.5, 2.2], look: [-1.6, -1.5, 1.4], des: 0.35 },
  { t: ninaT - 0.1, pos: [-0.7, -4.6, 1.5], look: [-1.3, -1.0, 0.9], des: 0.5 },
  { t: caminT - 0.1, pos: [-0.9, -2.9, 1.0], look: [-1.0, -0.8, 0.5], foco: 2.2, des: 1.0 },
  { t: hablarT + 0.2, pos: [0.4, -5.2, 2.0], look: [-1.2, -0.9, 1.0], des: 0.45 },
  // 4: la hermana y decenas de vecinos
  { t: c[4], pos: [-0.6, -5.2, 1.9], look: [-0.5, 0.3, 0.9], des: 0.45 },
  { t: decT - 0.2, pos: [-0.8, 3.6, 2.2], look: [-1.0, 10.2, 1.6], des: 0.4 },
  { t: decT + 0.9, pos: [1.2, 1.0, 2.6], look: [-1.2, 9.5, 1.0], des: 0.35 },
  // 5: la fábrica y su caño
  { t: c[5], pos: [2.0, -4.0, 3.2], look: [FBX, FBY, 5.5], des: 0.3 },
  { t: fabT + 0.5, pos: [6.0, 8.0, 3.0], look: [FBX + 1, FBY, 8], des: 0.3, glide: true },
  { t: tiraT - 0.1, pos: [CA.x + 3.4, 21.2, 1.2], look: [CA.x, 26.8, 0.2], des: 0.45 },
  // 6: la fábrica dice que no
  { t: c[6], pos: [0.5, -3.4, 2.0], look: [0.6, 2.0, 1.6], des: 0.45 },
  { t: culpaT - 0.25, pos: [1.6, -1.2, 1.9], look: [-0.9, 2.2, 1.6], des: 0.5 },
  // 7: el caño al río y el veneno a otros pueblos
  { t: c[7] + 0.1, pos: [CA.x + 2.6, 22.5, 2.4], look: [CA.x + 1.0, 27.4, 0.4], des: 0.45 },
  { t: mueveT - 0.1, pos: [CA.x + 5, 16.0, 5.5], look: [CA.x + 10, 28.5, 0.4], des: 0.3 },
  { t: rioT, pos: [24, 15.5, 4.5], look: [30, 27.5, 0.2], des: 0.3, glide: true },
  { t: venT - 0.1, pos: [25.0, 1.0, 5.0], look: [32.5, 15, 0.3], des: 0.3 },
  { t: otrosT + 0.1, pos: [27.5, 3.0, 3.2], look: [34.5, 13, 1.0], des: 0.35, glide: true },
  // 8: los médicos encuentran mercurio
  { t: c[8], pos: [0.9, -1.2, 2.1], look: [0.4, 3.6, 1.3], cut: true, des: 0.45 },
  { t: mercT - 0.1, pos: [0.4, 2.55, 1.45], look: [0.45, 3.5, 1.0], foco: 1.05, des: 1.6 },
  { t: barroT - 0.1, pos: [1.0, 2.7, 1.45], look: [0.95, 3.55, 1.1], foco: 0.95, des: 1.6 },
  { t: peloT - 0.1, pos: [-1.6, -0.6, 2.1], look: [-1.4, 3.4, 1.8], des: 0.6 },
  // 9: la prueba estaba adentro de la fábrica
  { t: c[9], pos: [FBX - 1, 20, 2.6], look: [FBX, FBY - 4, 4.4], des: 0.35 },
  { t: adentroT - 0.25, pos: [FBX - 0.4, 27.5, 2.2], look: [FBX, FBY - 4, 4.6], des: 0.5, glide: true },
  // 10: el médico de la fábrica y los gatos (laboratorio)
  { t: c[10], pos: [LX + 0.9, -3.8, 2.2], look: [LX + 1.3, 2.0, 1.35], cut: true, des: 0.4 },
  { t: comidaT - 0.15, pos: [LX + 2.2, -1.9, 1.9], look: [LX + 2.2, 1.6, 1.35], des: 0.6 },
  { t: aguaT - 0.1, pos: [LX + 1.0, 0.2, 1.75], look: [LX + 1.35, 2.0, 1.4], foco: 1.9, des: 1.3 },
  // 11: el gato 400 baila
  { t: c[11], pos: [LX + 1.6, 0.6, 1.5], look: [LX + 1.6, 2.2, 1.35], foco: 1.6, des: 1.6 },
  { t: bail2T - 0.1, pos: [LX + 1.0, 0.95, 1.25], look: [LX + 1.6, 2.2, 1.35], foco: 1.4, des: 1.6 },
  // 12: la empresa le ordena parar
  { t: c[12], pos: [LX - 0.4, -3.6, 2.1], look: [LX - 0.25, 1.2, 1.5], des: 0.45 },
  { t: callT - 0.25, pos: [LX - 1.35, -0.5, 1.85], look: [LX - 1.4, 1.0, 1.75], des: 0.7 },
  // 13: nueve años más
  { t: c[13], pos: [CA.x + 3.2, 21.5, 1.5], look: [CA.x, 26.8, 0.2], cut: true, des: 0.45 },
  { t: nueveT - 0.2, pos: [4, 8, 4.5], look: [CA.x, 27, 1.0], des: 0.3 },
  // 14: el mercurio pasa a los peces y a quien los come
  { t: c[14], pos: [CA.x + 1.8, 23.0, 0.6], look: [CA.x - 0.2, 26.2, 0.0], des: 0.6 },
  { t: pasabaT - 0.1, pos: [6.0, 3.0, 0.9], look: [5.4, 6.8, 0.0], des: 0.6, cut: true },
  { t: juntT - 0.15, pos: [-1.4, 0.2, 1.8], look: [-2.4, 3.4, 1.6], des: 0.6 },
  // 15: el balde bajo la gotera
  { t: c[15], pos: [BA.x + 1.4, BA.y - 2.6, 1.4], look: [BA.x, BA.y, 0.6], des: 0.6 },
  { t: gotT, pos: [BA.x + 0.25, BA.y - 1.25, 0.75], look: [BA.x, BA.y, 0.3], foco: 1.25, des: 1.8 },
  { t: cadaT + 0.3, pos: [BA.x + 0.9, BA.y - 1.6, 1.4], look: [BA.x, BA.y, 0.7], foco: 1.8, des: 1.2 },
  // 16: los gatos se llenan primero
  { t: c[16], pos: [CP.x + 0.9, CP.y - 2.2, 1.1], look: [CP.x, CP.y + 0.3, 0.45], foco: 2.4, des: 1.0 },
  { t: diasT - 0.1, pos: [CP.x - 0.4, CP.y - 1.4, 0.9], look: [CP.x - 0.25, CP.y + 0.4, 0.55], foco: 1.8, des: 1.4 },
  { t: llenT - 0.1, pos: [CP.x - 0.1, CP.y - 1.8, 1.25], look: [CP.x - 0.3, CP.y + 0.4, 0.95], foco: 2.2, des: 1.2 },
  // 17: 1968, el gobierno lo reconoce
  { t: c[17], pos: [0.4, -5.0, 2.6], look: [3.0, 14, 2.5], des: 0.3 },
  { t: govT - 0.1, pos: [0.6, 1.0, 2.3], look: [0.2, 9.6, 1.7], des: 0.4 },
  { t: recT, pos: [CA.x + 4, 20.8, 1.8], look: [CA.x, 26.8, 0.4], des: 0.45, cut: true },
  { t: c[18] - 0.02, pos: [CA.x + 2.2, 22.6, 1.3], look: [CA.x, 26.8, 0.3], des: 0.5, glide: true },
  // 18: los gatos no bailaban: estaban avisando
  { t: c[18], pos: [GX + 1.2, GY - 3.4, 1.0], look: [GX + 0.6, GY, 0.55], foco: 3.4, des: 0.8, cut: true },
  { t: avisT - 0.2, pos: [GX + 0.8, GY - 2.2, 0.75], look: [GX + 0.5, GY + 0.2, 0.6], foco: 2.2, des: 1.2 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('¿POR QUÉ BAILAN?', 2.55, c[1] + 1.2, 80);
grande('9 AÑOS MÁS', nueveT, c[14] - 0.1, 92);
grande('Japón · 1968', c[17] + 0.1, recT - 0.1, 80);
tag({ text: 'Fábrica química', en: [FBX, FBY - 4, 7], off: [-60, -300], from: fabT + 0.2, to: tiraT - 0.2 });
tag({ text: 'Agua de la fábrica', en: () => BOCA(), off: [-160, -280], from: tiraT + 0.1, to: c[6] - 0.1 });
tag({ text: 'Mercurio', en: [ME.x + 0.05, ME.y - 0.1, 1.15], off: [-150, -300], from: mercT + 0.05, to: barroT - 0.2 });
tag({ text: 'Agua de la fábrica', en: () => gJarra.localToWorld(V3(0, 0, 0.42)), off: [-200, -260], from: aguaT, to: c[11] - 0.1 });
tag({ text: 'Mercurio', en: () => BOCA(), off: [180, -300], from: merc2T, to: pasabaT - 0.2 });

// ---------- sonidos ----------
sfx(0, 'roll', 0.3); sfx(0.6, 'tap', 0.4); sfx(morT + 0.25, 'thud', 0.5); sfx(c[1] + 0.2, 'riser', 0.3);
sfx(cuervT + 0.75, 'thud', 0.45); sfx(cuervT + 1.05, 'thud', 0.4); sfx(flotT, 'splash', 0.4);
sfx(caminT + 0.1, 'thud', 0.45); sfx(hermT + 0.4, 'thud', 0.45); sfx(decT + 0.3, 'tap', 0.45);
sfx(tiraT, 'splash', 0.5); sfx(culpaT, 'tap', 0.5); sfx(mueveT + 0.2, 'clang', 0.45); sfx(venT, 'splash', 0.4);
sfx(mercT, 'pop', 0.35); sfx(barroT, 'pop', 0.35); sfx(peloT, 'pop', 0.35);
sfx(c[11] - 0.05, 'riser_to', 0.5); sfx(bail2T, 'clang', 0.4); sfx(ordT, 'tap', 0.5); sfx(callT + 0.2, 'thud', 0.4);
sfx(c[13] + 0.1, 'splash', 0.5); sfx(gotT, 'tap', 0.3); sfx(gotT + 0.6, 'tap', 0.3); sfx(cadaT + 0.4, 'tap', 0.3); sfx(gotasT, 'tap', 0.3);
sfx(llenT, 'pop', 0.4); sfx(recT + 0.1, 'clang', 0.45); sfx(avisT, 'puff', 0.35);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
const cae = (t, t0, d = 0.38) => { const u = lin(t, t0, t0 + d); return u * u * (1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (t - t0 - d) / 0.3)) * Math.PI)); };
const fuera = (...ms) => ms.flat().forEach(m => { m.visible = false; });
const tiembla = (t, f, a = 1) => mezclar(POSES.quieto, ARRIBA, 0.3 + 0.25 * Math.sin(t * 17 + f) * a);
let angCanio = 0;

k.run(t => {
  const cx = camera.position.x, enBahia = Math.abs(cx) < 45, enLab = Math.abs(cx - LX) < 12;
  gBahia.visible = enBahia; gLab.visible = enLab;
  const pose = {};
  const pon = (n, p, tumba = 0, lado = 1) => { pose[n] = { p, tumba, lado }; };
  fuera(HG, pregs, excl, cruces, plumas, gotas, humos.map(h => h.m), chorro.map(h => h.m));
  GA.forEach(g => { g.g.visible = false; }); GL.forEach(g => { g.g.visible = false; });
  cuervos.forEach(c => { c.g.visible = false; }); PECES.forEach(p => { p.visible = false; }); SALTAN.forEach(p => { p.visible = false; }); manchas.forEach(m => { m.visible = false; });
  gMesa.visible = gPiz.visible = gCarp.visible = false; gJarra.visible = enLab;

  if (enBahia) {
    olas.forEach(o => { o.m.position.x = o.x0 + 0.4 * Math.sin(t * 0.6 + o.f); });
    botes.forEach(b => { b.g.position.z = AG + 0.04 * Math.sin(t * 1.6 + b.f); b.g.rotation.x = 0.03 * Math.sin(t * 1.2 + b.f); b.ban.rotation.z = 0.2 * Math.sin(t * 5 + b.f); });
    faroles.forEach((f, i) => { f.rotation.x = 0.08 * Math.sin(t * 1.5 + i); });
    humos.forEach(h => { const [x, y] = chimeneas[h.ch], u = (t * 0.18 + h.f) % 1; ver(h.m, true, x + 4 * u + 0.4 * Math.sin(u * 7 + h.ch), y + 1.5 * u, 15.5 + 7 * u, 1.6 + 3.2 * u, undefined, 0.75 * (1 - u)); });
    // el caño: larga agua; en 'mueve' gira hacia el río; en 1968 se corta
    const crece = t < c[13] - 0.05 ? prog(t, mueveT, rioT + 0.1) : 0; alRio = crece > 0.97;
    ext.visible = crece > 0.01; ext.scale.x = Math.max(0.001, crece * EXL); codo.visible = alRio;
    const fluye = t < recT + 0.15 || t > END + 5;
    const B = BOCA(); const bm = mundo.worldToLocal(B.clone());
    if (fluye) chorro.forEach((h, i) => { const u = (t * 1.4 + h.f) % 1, dir = V3(0, -1, 0);
      ver(h.m, true, bm.x + dir.x * 0.9 * u, bm.y + dir.y * 0.9 * u, bm.z - 1.0 * u * u + 0.05 * Math.sin(i), 0.28 + 0.4 * u, undefined, 0.9 * (1 - u * 0.6)); });
    // la mancha: en la bahía al principio; después del caño al río, corre hacia el otro pueblo
    const haciaRio = alRio;
    manchas.forEach((m, i) => { const q = i / manchas.length;
      if (!haciaRio) { m.visible = true; const r = 1.2 + 2.2 * ((i * 0.37) % 1); m.position.set(CA.x - 3 + 7 * ((i * 0.618) % 1), 23.5 + 3.6 * ((i * 0.41) % 1), AG + 0.012); m.scale.setScalar(r * (1 + 0.04 * Math.sin(t + i))); }
      else { const avance = prog(t, rioT, otrosT + 0.6), d = q; m.visible = d < avance + 0.05; const p = V3(lerp(30.4, 30.9, d), lerp(26.5, 7, d), AG + 0.012); m.position.copy(p); m.position.x += Math.sin(i * 2.3) * 1.2; m.scale.setScalar(1.4 + 1.8 * ((i * 0.37) % 1)); } });
  }

  // ---------------- BAHÍA, por frase ----------------
  if (enBahia && t < c[1]) {                                                         // el gato que baila y se muere
    const muere = prog(t, morT + 0.05, morT + 0.45);
    posarGato(GA[0], { x: GX, y: GY, giro: 0.2 * Math.sin(t * 0.7), baila: 1 - muere * 0.9, muerto: muere, t });
    posarGato(GA[1], { x: GX + 1.5, y: GY + 2.2, espejo: true, baila: prog(t, bailT, bailT + 0.3), t, f: 2 });
    pon('F', { x: GX + 0.75, y: GY + 1.9, cara: t > bailT ? 'sorpresa' : 'normal', brazos: t > morT ? TAPA : mezclar(POSES.quieto, ARRIBA, 0.4 + 0.2 * Math.sin(t * 6)), alto: hop(t, 0.2, 0.12) });
    pregs.forEach((m, i) => { const kq = popIn(t, morT + 0.3 + i * 0.12, c[1] + 0.6, 0.22); ver(m, kq > 0.01, GX + 0.6 + (i - 1) * 0.35, GY + 1.0, 2.55 + 0.1 * (i === 1), 0.3 * kq); });
  } else if (enBahia && t < c[2]) {                                                  // los gatos tirados en el muelle
    posarGato(GA[0], { x: GX, y: GY, muerto: 1, t });
    posarGato(GA[1], { x: 1.0, y: 4.0, muerto: 1, giro: rad(160), t });
    posarGato(GA[2], { x: -2.2, y: 6.4, baila: 1, t, f: 1 });
    posarGato(GA[3], { x: 0.6, y: 9.0, muerto: 1, giro: 0.4, t });
    pon('F', { x: -1.3, y: 2.6, cara: 'triste', brazos: ENCOGE });
    pon('F2', { x: 1.0, y: 6.6, cara: 'sorpresa', brazos: SENALA_IZQ });
  } else if (enBahia && t < c[3]) {                                                  // cuervos que caen y peces que flotan
    posarGato(GA[3], { x: 0.6, y: 9.0, muerto: 1, giro: 0.4, t });
    cuervos.forEach((cv, i) => { const t0 = cuervT + 0.1 + i * 0.22, u = clamp01((t - t0) / 0.7), x = -0.2 + i * 0.6, y = 5.2 + (i % 2) * 0.6;
      cv.g.visible = t > t0 - 0.6; const z = t < t0 ? 5 + 1.2 * (t0 - t) : Math.max(0.1, 5 - 4.9 * u * u);
      cv.g.position.set(x + (t < t0 ? (t - t0) * 2 : 0), y, z); cv.g.rotation.set(u < 1 ? u * 5 : rad(80), 0, i * 0.8 + (u < 1 ? u * 3 : 0));
      cv.alas.forEach((a, s) => { a.rotation.x = (s ? -1 : 1) * (t < t0 ? 0.6 * Math.sin(t * 14) : 1.0 * (1 - u)); });
      if (u > 0.98 && u < 1) {} });
    plumas.forEach((m, i) => { const t0 = cuervT + 0.8 + (i % 5) * 0.22, u = (t - t0) / 0.8; ver(m, u > 0 && u < 1, -0.2 + (i % 5) * 0.6 + 0.2 * Math.sin(i), 5.4, 0.2 + 0.6 * u, 0.25, undefined, 0.6 * (1 - u)); });
    PECES.forEach((p, i) => { p.visible = true; p.position.set(3.0 + (i % 3) * 0.8 + 0.3 * Math.sin(i * 3), 12.0 + Math.floor(i / 3) * 0.8, AG + 0.05 + 0.02 * Math.sin(t * 2 + i)); p.rotation.set(rad(90), 0, i * 1.3 + 0.1 * Math.sin(t + i)); });
    pon('F2', { x: -1.1, y: 6.6, cara: 'sorpresa', brazos: mezclar(ARRIBA, TAPA, prog(t, cuervT + 0.6, cuervT + 1.0)), alto: hop(t, cuervT + 0.7, 0.15) });
    pon('F', { x: 1.2, y: 10.6, cara: 'triste', brazos: t > pecesT ? POSES.senala : 'quieto' });
  } else if (enBahia && t < c[5]) {                                                  // la niña; la hermana; los vecinos
    const fase3 = t < c[4];
    const tambalea = prog(t, ninaT + 0.3, caminT), caeN = cae(t, caminT + 0.15, 0.4);
    const xn = -1.4 + 0.5 * clamp01((t - c[3]) / 1.6);
    pon('N', fase3 && t < caminT ? { ...camina(t, c[3] - 0.3, ninaT + 0.6, -2.2, -1.4, -0.9), cara: 'normal', escala: ESC.N, ...(tambalea > 0 ? { piernas: [[[-0.14, 1.02], [-0.28 + 0.1 * Math.sin(t * 9), 0.58], [-0.10, 0.16]], [[0.14, 1.02], [0.30 - 0.1 * Math.sin(t * 9), 0.58], [0.12, 0.16]]], ladeo: 14 * Math.sin(t * 6) * tambalea, cara: 'sorpresa' } : {}) }
      : { x: -1.4, y: -0.9, cara: 'triste', escala: ESC.N }, fase3 ? caeN : 1, 1);
    pon('M', t < caminT + 0.3 ? { ...camina(t, c[3] - 0.3, ninaT + 0.6, -1.6, -0.4, -0.2), cara: 'sonrisa' } : !fase3 ? { x: -2.0, y: 0.4, cara: 'triste', brazos: TAPA } : { x: -0.4, y: -0.2, cara: 'sorpresa', brazos: fase3 ? ARRIBA : TAPA, alto: hop(t, caminT + 0.35, 0.18) });
    if (!fase3) {
      const caeH = cae(t, hermT + 0.3, 0.4);
      pon('H', { x: 1.2, y: 1.4, cara: caeH > 0.5 ? 'triste' : 'sorpresa', escala: ESC.H }, caeH, -1);
      gPiz.visible = true; pizarra(Math.round(lerp(2, 40, lin(t, decT, decT + 1.5))));
      const c1 = cae(t, decT + 0.5, 0.4), c2 = cae(t, decT + 0.9, 0.4);
      pon('V1', { x: 0.3, y: 8.6, cara: c1 > 0.5 ? 'triste' : 'sorpresa', brazos: c1 > 0 ? 'quieto' : TAPA }, c1, 1);
      pon('V2', { x: -2.6, y: 8.8, cara: c2 > 0.5 ? 'triste' : 'neutro', brazos: c2 > 0 ? 'quieto' : TAPA }, c2, -1);
      pon('F', { x: 0.9, y: 11.6, cara: 'triste', brazos: ENCOGE });
    }
  } else if (enBahia && t < c[6]) {                                                  // la fábrica
    pon('F', { x: 1.0, y: 3.2, cara: 'serio', brazos: POSES.senala });
  } else if (enBahia && t < c[7]) {                                                  // la fábrica dice que no
    const br = t > culpaT - 0.3 ? mezclar(POSES.jarras, POSES.abierto, 0.5 + 0.5 * Math.sin(t * 5)) : habla(t, 1);
    pon('G', { x: -0.5, y: 2.2, cara: 'canchero', brazos: br, alto: hop(t, culpaT, 0.08) });
    pon('F', { x: 1.05, y: 1.7, cara: 'enojado', brazos: SENALA_IZQ });
    pon('F2', { x: 2.0, y: 3.4, cara: 'enojado', brazos: POSES.jarras });
    pon('M', { x: 0.35, y: 4.8, cara: 'triste', brazos: TAPA });
  } else if (enBahia && t < c[9]) {                                                  // los médicos
    if (t >= c[8]) {
      gMesa.visible = true;
      pon('U1', { x: ME.x - 1.05, y: ME.y + 0.3, cara: t > mercT ? 'sorpresa' : 'serio', brazos: mezclar(POSES.quieto, ACERCA, prog(t, c[8] + 0.3, c[8] + 0.6)), inclina: 6 });
      pon('U2', { x: ME.x + 1.5, y: ME.y + 0.4, cara: 'serio', brazos: t > barroT ? POSES.senala : habla(t, 2) });
      pon('M', { x: -1.4, y: 3.4, cara: 'triste', brazos: 'quieto' });
      const hgs = [[ME.x + 0.05, ME.y - 0.12, 1.25, mercT], [ME.x + 0.55, ME.y - 0.06, 1.38, barroT], [-1.4, 3.35, 2.25, peloT]];
      hgs.forEach(([x, y, z, t0], i) => { const kq = popIn(t, t0, c[9] + 0.5, 0.25); ver(HG[i], kq > 0.01, x, y, z + 0.03 * Math.sin(t * 4 + i), (i === 2 ? 0.3 : 0.13) * kq); });
    }
  } else if (enBahia && t < c[10]) {                                                 // hacia la fábrica
    // solo decorado
  }

  if (enBahia && t >= c[13] && t < c[15]) {                                          // nueve años más; el mercurio pasa a los peces
    const bm = mundo.worldToLocal(BOCA());
    HG.forEach((m, i) => { const u = ((t - c[13]) * 0.35 + i / HG.length) % 1; ver(m, t >= merc2T - 0.2 || i < 6, bm.x - 1.5 + 3.4 * ((i * 0.618) % 1), bm.y - 0.5 - 3.5 * u, AG + 0.25 + 0.15 * Math.sin(t * 3 + i), 0.3 * Math.min(1, u * 6) * (1 - u * 0.4)); });
    SALTAN.forEach((p, i) => { const u = ((t - c[14]) * 0.6 + i / 4) % 1; p.visible = t >= pasabaT - 0.2; p.position.set(4.0 + i * 0.7, 6.2 + (i % 2) * 0.6, AG + 1.0 * Math.sin(u * Math.PI)); p.rotation.set(0, -(u - 0.5) * 2.4, i % 2 ? Math.PI : 0); });
    if (t >= pasabaT - 0.2) SALTAN.forEach((p, i) => { const kq = popIn(t, pasabaT + i * 0.15, c[15], 0.2); ver(HG[i], kq > 0.01, p.position.x, p.position.y - 0.1, p.position.z + 0.35, 0.22 * kq); });
    if (t >= juntT - 0.3) {
      const come = 0.5 + 0.5 * Math.sin(t * 6);
      pon('F', { x: -2.5, y: 3.4, cara: 'normal', brazos: mezclar(POSES.quieto, COME, come) });
      for (let i = 0; i < 4; i++) { const kq = popIn(t, juntT + 0.15 + i * 0.25, c[15], 0.22); ver(HG[10 + i], kq > 0.01, -2.5 + (i - 1.5) * 0.32, 3.35, 2.35 + 0.22 * (i % 2), 0.2 * kq); }
    }
  }
  if (enBahia && t >= c[15] && t < c[16]) {                                          // el balde bajo la gotera
    const nivel = lerp(0.05, 0.36, prog(t, c[15] + 0.3, c[16] - 0.2));
    aguaBalde.position.z = nivel; { const r = (0.155 + 0.04 * nivel / 0.42) / 0.17; aguaBalde.scale.set(r, r, 1); }
    gotas.forEach((m, i) => { const u = ((t - c[15]) * 1.3 + i / 3) % 1; ver(m, true, BA.x, BA.y - 0.02, lerp(2.2, nivel, u * u), 0.08, 0.12); });
    for (let i = 0; i < 4; i++) { const kq = popIn(t, cadaT + 0.2 + i * 0.3, c[16], 0.2); ver(HG[i], kq > 0.01, BA.x + 0.42, BA.y - 0.05, 0.2 + i * 0.16, 0.14 * kq); }
    posarGato(GA[2], { x: BA.x + 1.0, y: BA.y + 0.5, espejo: true, t, f: 1 });
  } else if (enBahia) { aguaBalde.position.z = 0.05; aguaBalde.scale.set(0.93, 0.93, 1); }
  if (enBahia && t >= c[16] && t < c[17]) {                                          // los gatos comen pescado y se llenan
    const tiemblaG = prog(t, llenT, llenT + 0.4);
    posarGato(GA[0], { x: CP.x - 0.45, y: CP.y + 0.5, espejo: true, come: 1 - tiemblaG, baila: tiemblaG * 0.8, t });
    posarGato(GA[1], { x: CP.x + 0.35, y: CP.y + 0.6, come: 1, t, f: 3 });
    const n = Math.floor(lin(t, diasT - 0.2, llenT + 0.2) * 6);
    for (let i = 0; i < 6; i++) { const kq = i < n ? popIn(t, lerp(diasT - 0.2, llenT + 0.2, i / 6), END + 2, 0.2) : 0; ver(HG[i], kq > 0.01, CP.x - 0.5 + (i % 3) * 0.2, CP.y + 0.4, 1.0 + Math.floor(i / 3) * 0.2 + 0.02 * Math.sin(t * 5 + i), 0.15 * kq); }
  }
  if (enBahia && t >= c[17] && t < c[18]) {                                          // 1968
    pon('M', { x: 0.2, y: 9.2, cara: 'serio', brazos: 'quieto' }); pon('N', { x: 0.9, y: 9.0, cara: 'serio', escala: ESC.N });
    pon('F', { x: 1.65, y: 9.6, cara: 'serio', brazos: POSES.jarras }); pon('F2', { x: 2.5, y: 9.2, cara: 'neutro', brazos: SENALA_IZQ });
    gPiz.visible = true; pizarra('CULPA:FÁBRICA');
  }
  if (enBahia && t >= c[18]) {                                                       // los gatos sentados, avisando
    posarGato(GA[0], { x: GX + 0.15, y: GY, giro: 0.15 * Math.sin(t * 0.8), t });
    posarGato(GA[1], { x: GX + 1.15, y: GY + 0.4, espejo: true, t, f: 2 });
    posarGato(GA[2], { x: GX + 2.0, y: GY + 1.4, t, f: 4 });
    excl.forEach((m, i) => { const kq = popIn(t, avisT + i * 0.15, END + 2, 0.22); ver(m, kq > 0.01, GX + 0.15 + i * 1.0, GY - 0.05, 1.05 + 0.04 * Math.sin(t * 6 + i), 0.28 * kq); });
  }

  // ---------------- LABORATORIO ----------------
  if (enLab) {
    lamp.rotation.y = 0.05 * Math.sin(t * 1.3);
    const baila400 = prog(t, bail2T - 0.05, bail2T + 0.25);
    posarGato(GL[0], { x: JAULAS[0].x + 0.1, y: MY + 0.1, z: 1.06, t, s: 0.9, f: 1 });
    posarGato(GL[1], { x: JAULAS[1].x + 0.1, y: MY + 0.1, z: 1.06, espejo: true, t, s: 0.9, f: 2, come: t < c[11] ? 0.6 : 0 });
    posarGato(GL[2], { x: JAULAS[2].x + 0.1, y: MY + 0.1, z: 1.06, t, s: 0.9, baila: baila400, come: t < bail2T - 0.1 && t > aguaT ? 1 : 0, f: 3 });
    if (t >= c[11] && t < c[12] + 0.5) excl.forEach((m, i) => { const kq = popIn(t, bail2T + 0.1 + i * 0.12, c[12] + 0.5, 0.22); ver(m, kq > 0.01, JAULAS[2].x - 0.25 + i * 0.5, MY - 0.45, 2.15 + 0.03 * Math.sin(t * 7 + i), 0.24 * kq); });
    // el médico sirve el agua de la fábrica
    const sirve = prog(t, comidaT - 0.3, comidaT + 0.1) * (1 - prog(t, c[11] - 0.2, c[11] + 0.1));
    const brD = t < c[12] ? mezclar(POSES.quieto, SIRVE, sirve) : (t < callT ? ENCOGE : 'quieto');
    pon('D', { x: t >= c[12] ? LX + 0.9 : LX + 2.6, y: t >= c[12] ? MY - 1.1 : MY - 0.85, cara: t > bail2T ? 'sorpresa' : t > c[12] ? 'triste' : 'serio', brazos: t >= c[11] && t < c[12] ? mezclar(TAPA, ARRIBA, 0.3) : brD, alto: hop(t, bail2T + 0.1, 0.12) });
    D.posar(vivo(pose.D.p, t, DESF.D));
    if (sirve > 0.05) { const p = fx.manoMundo(D, SIRVE); gJarra.position.set(p.x - 0.05, p.y - 0.08, p.z - 0.25); gJarra.rotation.y = -rad(70) * prog(t, comidaT + 0.1, aguaT + 0.2); }
    else { gJarra.position.set(LX + 2.35, MY - 0.15, 1.0); gJarra.rotation.y = 0; }
    if (t >= c[12]) {
      const entra = t < c[12] + 0.6;
      pon('G', entra ? { ...camina(t, c[12] - 0.3, c[12] + 0.6, LX - 3.2, LX - 1.4, MY - 1.1), cara: 'enojado' } : { x: LX - 1.4, y: MY - 1.1, cara: t > callT - 0.15 ? 'serio' : 'enojado', brazos: t > callT - 0.15 ? SOPLA : POSES.senala, alto: hop(t, ordT, 0.1) });
      gCarp.visible = true; const guarda = prog(t, callT + 0.1, callT + 0.6);
      gCarp.position.set(lerp(LX - 1.2, LX + 3.4, guarda), lerp(MY - 0.2, 0.6, guarda), lerp(1.0, 0.75, guarda) + 0.35 * Math.sin(guarda * Math.PI)); gCarp.rotation.z = guarda * 1.2;
    }
  }

  // personajes: se posan los que tocan y se esconde al resto
  for (const n in TODOS) { const q = pose[n], Pn = TODOS[n]; if (!q) { Pn.posar(oculto); continue; }
    Pn.posar(vivo({ escala: ESC[n], ...q.p }, t, DESF[n])); Pn.raiz.rotation.y = q.lado * q.tumba * rad(86); if (q.tumba) Pn.raiz.position.z += 0.40 * (q.p.escala || 0.85) / 0.85 * Math.min(1, Math.abs(q.tumba) * 1.2); }
});
