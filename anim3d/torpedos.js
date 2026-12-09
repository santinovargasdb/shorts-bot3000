// Episodio (misterios, lote 5, variante control): los torpedos Mark 14 que fallaban justo en el tiro perfecto.
// Decorados lado a lado en x:
//   0   OCÉANO (bajo el agua): el petrolero (casco con su cara en z = -4), el submarino cortado al medio a la izquierda
//       (sala de torpedos, sala del periscopio, cucheta), la red de práctica con la regla (x = -23)
//   56  BASE: oficina del cuartel (oficial de blanco, escritorio, blanco de tiro, pizarrón), galpón de los expertos
//       (mesa larga) y muelle (grúa, submarino en superficie, torpedos nuevos)
//   121 ISLA: el acantilado rojo, el submarino en superficie, la lancha; a la derecha el muelle de pruebas: grúa de
//       "27 m", placa de acero, pizarra de palitos, la cabeza cortada al medio (aguja y detonador), el banco con cajón
// Bandos: tripulación de submarinos de AZUL (capitán, marineros); cuartel y expertos de BLANCO.
//
// LISTA DE TOMAS (una cada ~1-2,5 s; [E] = qué suma cada eslabón)
//  0,0  cámara pegada atrás de un torpedo que corre hacia el casco; 1,15 choca de frente: "clonc", rebota y se hunde
//  1,3  de costado: los anillos del golpe; 2,05 llega otro torpedo y rebota igual
//  2,9  plano general: el casco enorme; dos explosiones lejos (3,2 y 3,5); torpedos tirados en el fondo  [cartel 15 TORPEDOS]
//  4,6  viaje al casco: otro le pega (5,2) y nada; 6,15 viaje al submarino cortado: el capitán en el periscopio
//  6,95 su cara, con bronca
//  7,8  CORTE oficina: el oficial de blanco golpea el escritorio; 9,15 su cara gritando (!); 10,7 viaje al blanco de tiro
// 11,55 viaje al pizarrón: tiros cruzados que explotan, el tiro a 90° "PERFECTO", y la cruz roja         [E] la paradoja
// 14,3  el oficial, de brazos cruzados, no le cree
// 15,54 CORTE submarino: el capitán palmea su último torpedo; 16,3 la mano; 17,2-18,0 viaje hacia afuera     [E] lo guarda
// 18,6  CORTE muelle: la grúa saca el torpedo; 19,95 viaje al galpón: los expertos lo desarman; 20,55 se encogen de hombros
// 21,28 CORTE red de práctica: un torpedo corre y la rompe más abajo de la línea verde; 23,6 la regla con "3 m"  [E] 1942
// 27,3  viaje al submarino: el capitán desarma la cabeza con un destornillador; 29,4 tacha una línea del informe [E] a mano
// 31,15 viaje al casco: otro "clonc"; 32,1 el fondo lleno de torpedos                                      [E] re-gancho
// 32,86 CORTE isla: el acantilado; 33,95 capitán y marinero en cubierta; 35,25 salen tres torpedos con estela [E] la prueba
// 37,95 dos explotan contra la roca; 39,2 el tercero queda clavado; 40,15 la lancha lo saca partido
// 42,35 viaje a la grúa de "27 m": cae una cabeza con arena sobre la placa (43,1-44,0)                     [E] la grúa
// 45,15 pizarra: de frente 7 cruces y 3 tildes; de costado, tildes                         [cartel 7 DE 10 FALLAN]
// 49,25 viaje a la cabeza cortada: el golpe sacude, la guía se dobla y la aguja se traba (✗) sin tocar el detonador
// 54,75 viaje al banco: el marinero empuja el cajón de golpe y se traba; más fuerte, menos se mueve      (analogía)
// 58,87 CORTE oficina: el oficial mira el tiro "PERFECTO" y se le cae el lápiz
// 61,6  viaje al muelle: torpedos nuevos con etiqueta "SEPT. 1943"; el capitán contento   [cartel SEPTIEMBRE 1943]
// 65,37 CORTE océano: el mismo plano del cuadro 0; esta vez el torpedo explota (loop); 66,4 plano general
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic } from '/lib/decor.js';
import { rng, gradientTex } from '/lib/kit.js';

const k = await setup('torpedos', { light: { ambient: 1.6, sun: 1.9 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const OX = 56, GX = 63, DX = 71, IX = 121.5;
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), c: v3(), d: v3(), hc: v3(), ho: v3(), ht: v3(), hm: v3(), he1: v3(), he2: v3() };
const vis = (o, s) => { o.visible = s > 0.01; if (o.visible) o.scale.setScalar(Math.max(s, 0.001)); };

// ---------------- tiempos ----------------
const W = {
  torp0: at('torpedos'), deten: at('detenido'), dos0: at('dos'), explo0: at('explotaron'),
  pegaban: at('pegaban', c[1]), sordo1: at('sordo', c[1]), nada1: at('nada', c[1]),
  culpan: at('culpan', c[2]), capit2: at('capitanes', c[2]), apuntar2: at('apuntar', c[2]),
  fallaban: at('fallaban', c[3]), perfectos: at('perfectos', c[3]), frente3: at('frente', c[3]), angulo: at('angulo', c[3]),
  guarda: at('guarda', c[4]), ultimo: at('ultimo', c[4]), lleva: at('lleva', c[4]), base: at('base', c[4]),
  desarman: at('desarman', c[5]), nadaR: at('nada', c[5]),
  falla6: at('falla', c[6]), red: at('red', c[6]), vieron: at('vieron', c[6]), tres6: at('tres', c[6]), hondo: at('hondo', c[6]),
  arreglaban: at('arreglaban', c[7]), cuenta: at('cuenta', c[7]), cambiaban: at('cambiaban', c[7]), informes: at('informes', c[7]),
  sordo8: at('sordo', c[8]), seguia: at('seguia', c[8]),
  casi9: at('casi', c[9]), probado: at('probado', c[9]), disparan: at('disparan', c[9]), acant: at('acantilado', c[9]),
  explotan: at('explotan', c[10]), tercero: at('tercero', c[10]), recuperan: at('recuperan', c[10]), partido: at('partido', c[10]),
  sueltan: at('sueltan', c[11]), arena: at('arena', c[11]), grua: at('grua', c[11]), veinti: at('veintisiete', c[11]),
  siete: at('siete', c[12]), fallan: at('fallan', c[12]), costado: at('costado', c[12]), funcionan: at('funcionan', c[12]),
  golpe13: at('golpe', c[13]), brusco: at('brusco', c[13]), trababa: at('trababa', c[13]), aguja: at('aguja', c[13]), detonador: at('detonador', c[13]),
  cajon: at('cajon', c[14]), empuja: at('empuja', c[14]), fuerte14: at('fuerte', c[14]), menos14: at('menos', c[14]),
  perfecto15: at('perfecto', c[15]), explotaba: at('explotaba', c[15]),
  septiembre: at('septiembre', c[16]), primeros16: at('primeros', c[16]), arreglados: at('arreglados', c[16]),
  sabian: at('sabian', c[17]), apuntar17: at('apuntar', c[17]),
};
const CUT_DOCK = W.base - 0.05;
const OCEAN = t => t < c[2] || (t >= c[4] && t < CUT_DOCK) || (t >= c[6] && t < c[9]) || t >= c[17];

// ---------------- fondo: agua o cielo, pegado a la cámara ----------------
scene.add(k.camera);
const SKYH = 2 * 550 * Math.tan(19 * PI / 180) * 1.1;
const bgPlane = tx => { const m = new THREE.Mesh(new THREE.PlaneGeometry(SKYH * 0.62, SKYH), new THREE.MeshBasicMaterial({ map: tx, depthWrite: false })); m.position.z = -550; m.renderOrder = -10; k.camera.add(m); return m; };
const bgSea = bgPlane(gradientTex([[0, '#7fd3ee'], [0.3, '#3a9ccc'], [0.7, '#1d6a9e'], [1, '#123f6a']]));
const bgSky = bgPlane(gradientTex([[0, '#5fa8e0'], [0.55, '#bfe0f2'], [1, '#f6ecd0']]));

// ---------------- utilidades ----------------
function canvasTex(w, h, paint, rep = null) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
/** Texto pintado como objeto de la escena (no recibe luz). */
function txt(parent, text, w, h, x, y, z, { fg = '#ffffff', bg = null, stroke = '#1e1428', px = 512, bold = 800 } = {}) {
  return picture(parent, w, h, x, y, z, (g, Wd, Hd) => {
    if (bg) { g.fillStyle = '#1e1428'; g.fillRect(0, 0, Wd, Hd); g.fillStyle = bg; g.fillRect(8, 8, Wd - 16, Hd - 16); }
    const size = Math.min(Hd * 0.62, (Wd - 30) / (text.length * 0.64));
    g.font = `${bold} ${size}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (stroke) { g.lineJoin = 'round'; g.lineWidth = size * 0.18; g.strokeStyle = stroke; g.strokeText(text, Wd / 2, Hd / 2 + size * 0.05); }
    g.fillStyle = fg; g.fillText(text, Wd / 2, Hd / 2 + size * 0.05);
  }, px);
}
/** Marca de tiza: 'x' (cruz roja) o 'v' (tilde verde). */
function mark(parent, kind, s, x, y, z) {
  return picture(parent, s, s, x, y, z, (g, Wd, Hd) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); if (kind === 'x') { g.moveTo(Wd * 0.2, Hd * 0.2); g.lineTo(Wd * 0.8, Hd * 0.8); g.moveTo(Wd * 0.8, Hd * 0.2); g.lineTo(Wd * 0.2, Hd * 0.8); } else { g.moveTo(Wd * 0.18, Hd * 0.55); g.lineTo(Wd * 0.42, Hd * 0.8); g.lineTo(Wd * 0.85, Hd * 0.2); } g.stroke(); };
    g.strokeStyle = '#1e1428'; g.lineWidth = Wd * 0.2; path(); g.strokeStyle = kind === 'x' ? '#ff4a3a' : '#5fd36a'; g.lineWidth = Wd * 0.12; path();
  }, 128);
}

/** Torpedo de caricatura: eje +x local (la cabeza adelante). outer = posición + rumbo; g = cabeceo y giro. */
function makeTorpedo(L = 1.6, r = 0.13, { head = 0x5d6772, body = 0x9aa3ad, parent = scene, stripe = null } = {}) {
  const outer = new THREE.Group(); parent.add(outer);
  const g = new THREE.Group(); outer.add(g);
  const cylX = (rad, len, color, x, par = g) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 22), flat(color)), 0.012); m.rotation.z = PI / 2; m.position.x = x; par.add(m); return m; };
  cylX(r, L * 0.62, body, 0);
  for (const x of [-0.2, 0.12]) { const s = new THREE.Mesh(new THREE.TorusGeometry(r * 1.004, r * 0.05, 6, 24), INK); s.rotation.y = PI / 2; s.position.x = x * L; g.add(s); }
  const headG = new THREE.Group(); headG.position.x = L * 0.31; g.add(headG);
  cylX(r, L * 0.14, head, L * 0.07, headG);
  const nose = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 22, 12, 0, PI * 2, 0, PI / 2), flat(head)), 0.012); nose.rotation.z = -PI / 2; nose.position.x = L * 0.14; headG.add(nose);
  { const band = new THREE.Mesh(new THREE.TorusGeometry(r * 1.006, r * 0.09, 6, 24), INK); band.rotation.y = PI / 2; headG.add(band); }
  if (stripe) for (const x of [0.04, 0.1]) { const s = new THREE.Mesh(new THREE.TorusGeometry(r * 1.01, r * 0.12, 6, 24), basic(stripe)); s.rotation.y = PI / 2; s.position.x = x * L; headG.add(s); }
  const tail = outlined(new THREE.Mesh(new THREE.ConeGeometry(r, L * 0.2, 22), flat(body)), 0.012); tail.rotation.z = PI / 2; tail.position.x = -L * 0.41; g.add(tail);
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.rotation.x = i * PI / 2 + PI / 4; f.position.x = -L * 0.44; g.add(f); const fin = outlined(new THREE.Mesh(new THREE.BoxGeometry(L * 0.09, r * 1.2, 0.016), flat(0x4a525e)), 0.006); fin.position.y = r * 0.8; f.add(fin); }
  const prop = new THREE.Group(); prop.position.x = -L * 0.53; g.add(prop);
  for (let i = 0; i < 3; i++) { const bg = new THREE.Group(); bg.rotation.x = i * 2 * PI / 3; prop.add(bg); const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.014, r * 1.0, r * 0.4), flat(0xd9b04a)), 0.005); b.position.y = r * 0.5; bg.add(b); }
  return { outer, g, headG, prop, L, r };
}
const placeT = (tp, x, y, z, heading, pitch = 0, roll = 0) => { tp.outer.position.set(x, y, z); tp.outer.rotation.set(0, heading, 0); tp.g.rotation.set(roll, 0, pitch); };

/** Anillos del golpe (el "ruido sordo"), de frente a +z. */
function makeRings(n = 2, r0 = 0.22) {
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r0 * 1.32, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  return (t, t0, x, y, z) => list.forEach((m, i) => { const u = (t - t0 - i * 0.14) / 0.75; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(x, y, z); m.scale.setScalar(1 + 3.2 * u); m.material.opacity = 0.9 * (1 - u); });
}
/** Explosión sin destello: bolas naranjas que crecen y humo (o burbujas bajo el agua) que sube. */
function makeBlast(size = 1, { under = true, nF = 9, nS = 12 } = {}) {
  const r = rng(Math.round(size * 100) + 7);
  const mk = (rad, color) => { const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 14, 10), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; };
  const fire = Array.from({ length: nF }, (_, i) => ({ m: mk(0.26 * size, [0xff8a2a, 0xffc040, 0xff6a2a][i % 3]), d: V(r() - 0.5, r() * 0.8 + 0.1, r() * 0.6).normalize() }));
  const smoke = Array.from({ length: nS }, () => ({ m: mk(0.3 * size, under ? 0xd8f1ff : 0x6c707a), d: V(r() - 0.5, r() * 0.7 + 0.3, r() * 0.6).normalize(), dl: r() * 0.35 }));
  return (t, t0, x, y, z) => {
    const u = t - t0;
    fire.forEach(f => { f.m.visible = u > 0 && u < 1.0; if (!f.m.visible) return; const e = 1 - Math.exp(-6 * u);
      f.m.position.set(x + f.d.x * 0.9 * size * e, y + f.d.y * 0.9 * size * e, z + 0.15 + f.d.z * 0.7 * size * e); f.m.scale.setScalar(0.5 + 1.5 * Math.min(u / 0.3, 1)); f.m.material.opacity = 0.95 * (1 - lin(u, 0.35, 1.0)); });
    smoke.forEach(s => { const v = u - s.dl; s.m.visible = v > 0 && v < 2.6; if (!s.m.visible) return;
      s.m.position.set(x + s.d.x * 1.1 * size * (1 - Math.exp(-3 * v)), y + s.d.y * 0.8 * size * (1 - Math.exp(-3 * v)) + (under ? 1.4 : 0.7) * v * size, z + 0.1 + s.d.z * 0.8 * size);
      s.m.scale.setScalar(0.6 + 1.6 * Math.min(v, 1.2)); s.m.material.opacity = (under ? 0.7 : 0.8) * Math.min(v / 0.15, 1) * (1 - lin(v, 1.2, 2.6)); });
  };
}
/** Burbujas que nacen en origin(tb) y suben. */
function makeBubbles(n, rad = 0.045) {
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe8f8ff, transparent: true, opacity: 0.85, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  return {
    hide() { list.forEach(m => { m.visible = false; }); },
    run(t, t0, t1, origin, { life = 1.2, rise = 0.9, spread = 0.18 } = {}) {
      list.forEach((m, i) => { const u = (((t - t0) / life + i / n) % 1 + 1) % 1, tb = t - u * life;
        if (tb < t0 || tb > t1 || t < t0) { m.visible = false; return; }
        m.visible = true; origin(tb, T.d); const s = Math.sin(i * 12.9898) * 0.5;
        m.position.set(T.d.x + s * spread + 0.04 * Math.sin(t * 7 + i), T.d.y + rise * u, T.d.z + Math.cos(i * 4.1) * spread * 0.5);
        m.scale.setScalar(0.6 + 0.8 * u); m.material.opacity = 0.85 * (1 - u * u); });
    },
  };
}
/** Pescado de caricatura (mira a +x). */
function makeFish(color, s = 1) {
  const g = new THREE.Group(); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2 * s, 16, 10), flat(color)), 0.012); b.scale.set(1.3, 0.75, 0.45); g.add(b);
  const tl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.11 * s, 0.18 * s, 3), flat(color)), 0.008); tl.rotation.z = -PI / 2; tl.position.x = -0.3 * s; tl.scale.z = 0.3; g.add(tl);
  const e = new THREE.Mesh(new THREE.CircleGeometry(0.045 * s, 12), basic(0xffffff)); e.position.set(0.13 * s, 0.04 * s, 0.095 * s); g.add(e);
  const p = new THREE.Mesh(new THREE.CircleGeometry(0.022 * s, 10), INK); p.position.set(0.14 * s, 0.04 * s, 0.1 * s); g.add(p);
  return { g, tl };
}

// =====================================================================================
// OCÉANO (x = 0): fondo de arena, superficie arriba, el petrolero y el submarino cortado
// =====================================================================================
const HZ = -4, TY = 4.2, NOSE = 0.85, WS = 6.2;
surface(scene, tex.cobble({ base: '#d8c79a', line: '#c2ae7c', seed: 21 }, 14, 8), 90, 40, -5, 0.001, 2, true);
const surfTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#a8e6f6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e6fbff'; g.lineWidth = 6; const r = rng(4);
  for (let i = 0; i < 18; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 12, x + 44, y); g.stroke(); } }, [16, 8]);
const surf = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), new THREE.MeshBasicMaterial({ map: surfTex, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
surf.rotation.x = PI / 2; surf.position.set(-5, WS, 2); scene.add(surf);
// rayos de luz que bajan
const rays = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.position.set(-28 + i * 6.3, 3, -2.5 + (i % 3)); m.rotation.z = 0.32; scene.add(m); return m; });
// rocas y algas
const ROCK = flat(0x6f7b86);
for (const [x, z, s] of [[-3, -3, 0.6], [14, -2.6, 0.8], [22, -3.2, 0.5], [-18, -2, 0.7], [-27, 1, 0.9], [2, 3.5, 0.5], [17, 3, 0.7], [-12, 4.5, 0.6]]) { const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), ROCK), 0.02); m.position.set(x, s * 0.45, z); m.scale.y = 0.6; scene.add(m); }
const weeds = [];
for (const [x, z, h] of [[-1, -2.5, 1.6], [0.5, -3.2, 2.2], [12.5, -2.4, 1.8], [19, -2.9, 2.4], [24, -2.2, 1.5], [-16, -2.4, 2.0], [-20, 0.6, 1.8], [-26.5, 2, 2.4], [-21, 5, 1.6], [3.5, 4, 1.4], [-3, 6, 1.9]]) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const segs = [];
  let par = g; for (let i = 0; i < 4; i++) { const s = new THREE.Group(); s.position.y = i ? h / 4 : 0; par.add(s); const m = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.07, h / 4, 4, 8), flat(i % 2 ? 0x4f9a45 : 0x5fae4d)), 0.012); m.position.y = h / 8; s.add(m); segs.push(s); par = s; }
  weeds.push(segs);
}
const fish = [[0xffa53a, 0.9], [0xffd23a, 0.7], [0xff6a5a, 0.8], [0xffa53a, 0.6], [0xb06aff, 0.8], [0xffd23a, 0.9], [0x6ad3ff, 0.7], [0xffa53a, 0.75]].map(([col, s], i) => ({ ...makeFish(col, s), i }));

// --- el petrolero (cara del casco hacia +z, en z = -4) ---
const TK = new THREE.Group(); scene.add(TK);
block(TK, 0xa8372c, 1.5, 31, 3.0, 5.9, HZ, -8, 0.03);
block(TK, 0x2b2f3a, 1.5, 31, 5.9, 9.6, HZ, -8, 0.03);
block(TK, 0xe6e1d3, 1.5, 31, 5.88, 6.02, HZ + 0.02, -7.9, 0.01);
{ const belly = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(1.0, 28, 8, 20), flat(0x96302a)), 0.03); belly.rotation.z = PI / 2; belly.position.set(16.25, 3.1, -6.0); TK.add(belly); }
{ const plates = picture(scene, 29.5, 6.6, 16.25, 6.3, HZ + 0.012, (g, w, h) => { g.strokeStyle = 'rgba(15,10,25,0.55)'; g.lineWidth = 4;
    for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(i * w / 12, 0); g.lineTo(i * w / 12, h); g.stroke(); }
    for (const y of [0.3, 0.58]) { g.beginPath(); g.moveTo(0, y * h); g.lineTo(w, y * h); g.stroke(); }
    g.fillStyle = 'rgba(15,10,25,0.6)'; for (let i = 0; i < 70; i++) for (const y of [0.22, 0.5, 0.78]) { g.beginPath(); g.arc(i * w / 70 + 6, y * h, 3.5, 0, 7); g.fill(); } }, 1024);
  plates.material.depthWrite = false; }
// torpedos que ya quedaron en el fondo
const floorT = [[3.2, -2.4, 0.4, 0.2], [7.8, -1.6, -0.5, 0.6], [11.2, -2.8, 0.9, -0.3], [5.4, -0.6, 2.2, 0.4], [13.6, -1.2, -1.1, 1.2], [9.4, -3.1, 1.6, 0]].map(([x, z, h, rl]) => { const tp = makeTorpedo(1.5, 0.12); placeT(tp, x, 0.13, z, h, 0, rl); return tp; });

// --- el submarino cortado al medio (eje en x, abierto hacia +z) ---
const SB = V(-7.5, 2.2, -1.0), SR = 1.8, FLOOR = 1.2;
const sub = new THREE.Group(); sub.position.copy(SB); scene.add(sub);
const half = (r, len, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 44, 1, true, PI / 2, PI), mat); m.rotation.z = PI / 2; sub.add(m); return m; };
half(SR, 11.4, flat(0x4f5b66)); half(SR - 0.08, 11.4, flat(0xcfd6bf, { side: THREE.BackSide }));
const quarter = (r, phi0, mat, x) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 18, phi0, PI / 2), mat); m.position.x = x; sub.add(m); return m; };
quarter(SR, 1.5 * PI, flat(0x4f5b66), -5.7); quarter(SR - 0.08, 1.5 * PI, flat(0xcfd6bf, { side: THREE.BackSide }), -5.7);
{ const st = quarter(SR, PI, flat(0x4f5b66), 5.7); st.scale.x = 1.1; const st2 = quarter(SR - 0.08, PI, flat(0xcfd6bf, { side: THREE.BackSide }), 5.7); st2.scale.x = 1.1; }
// borde del corte (tinta) y cubierta
for (const y of [SR, -SR]) block(sub, INK, -5.7, 5.7, y - 0.04, y + 0.04, 0.03, -0.05, 0);
block(sub, 0x3f4a55, -3.4, -0.9, SR - 0.05, SR + 1.25, -0.05, -0.75, 0.02);                                  // torre
block(sub, 0x2b2f3a, -3.5, -0.8, SR + 1.2, SR + 1.32, -0.02, -0.78, 0.012);
// periscopio: afuera (cruza la superficie) y adentro (ocular con manijas)
const PX = -7.85, PZ = -1.55;
{ const out = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.2, 10), flat(0x6b7480)), 0.012); out.position.set(PX - SB.x, SR + 2.3, PZ - SB.z); sub.add(out);
  block(sub, 0x6b7480, PX - SB.x - 0.08, PX - SB.x + 0.16, SR + 3.3, SR + 3.5, PZ - SB.z + 0.08, PZ - SB.z - 0.08, 0.01);
  const inn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.5, 12), flat(0x8a929c)), 0.012); inn.position.set(PX - SB.x, 0.95, PZ - SB.z); sub.add(inn);
  block(sub, 0x5d6772, PX - SB.x - 0.14, PX - SB.x + 0.14, 0.02, 0.26, PZ - SB.z + 0.14, PZ - SB.z - 0.12, 0.012);
  for (const s of [-1, 1]) { const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), flat(0x2b2f3a)), 0.006); h.rotation.z = PI / 2; h.position.set(PX - SB.x + s * 0.24, 0.12, PZ - SB.z); sub.add(h); }
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), basic(0x9fe3f5)); lens.position.set(PX - SB.x, 0.15, PZ - SB.z + 0.145); sub.add(lens); }
// piso, mamparos, caños, relojes, válvulas, luz roja
block(scene, 0x8a8f99, -13.2, -1.8, FLOOR - 0.12, FLOOR, -2.6, -0.75, 0.014);
{ const fl = picture(scene, 11.4, 1.85, -7.5, FLOOR + 0.002, -1.67, (g, w, h) => { g.fillStyle = '#9aa0a8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6c727c'; g.lineWidth = 3; for (let i = 0; i < 46; i++) { g.beginPath(); g.moveTo(i * w / 46, 0); g.lineTo(i * w / 46, h); g.stroke(); } }, 1024); fl.rotation.x = -PI / 2; }
for (const x of [-13.25, -9.8, -5.8]) { block(scene, 0xa9b09a, x - 0.06, x + 0.06, FLOOR, 3.95, -2.55, -1.0, 0.014); }
for (const [y, z, col] of [[3.55, -2.45, 0xc8443a], [3.35, -2.55, 0xe0b030], [3.7, -2.25, 0x6b7480]]) { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 11.4, 10), flat(col)), 0.01); p.rotation.z = PI / 2; p.position.set(-7.5, y, z); scene.add(p); }
const gauges = [];
for (const [x, y] of [[-9.2, 2.75], [-8.75, 2.9], [-6.6, 2.75], [-6.2, 2.85], [-4.6, 2.9]]) { const g = new THREE.Group(); g.position.set(x, y, -2.66); scene.add(g);
  g.add(new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), INK)); const f = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), basic(0xfff8e6)); f.position.z = 0.003; g.add(f);
  const n = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.1), basic(0xd6302a)); n.geometry.translate(0, 0.045, 0); n.position.z = 0.006; g.add(n); gauges.push(n); }
for (const [x, y] of [[-8.4, 2.2], [-6.9, 2.25]]) { const v = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 20), flat(0xd6402e)); v.position.set(x, y, -2.62); scene.add(v); }
const redLamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff4a3a })); redLamp.position.set(-7.6, 3.75, -1.9); scene.add(redLamp);
// sala de torpedos: puertas de los tubos (en el mamparo de proa), estante vacío, el último torpedo en su cuna
for (const y of [1.9, 2.85]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), flat(0xc9a24a)); d.rotation.y = PI / 2; d.position.set(-13.18, y, -1.75); scene.add(d);
  const rr = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 6, 24), INK); rr.rotation.y = PI / 2; rr.position.set(-13.17, y, -1.75); scene.add(rr); }
for (const x of [-12.6, -11.0]) block(scene, 0x5d6772, x - 0.05, x + 0.05, 2.55, 3.05, -2.55, -2.1, 0.01);
block(scene, 0x7a4b2a, -12.9, -10.7, 2.5, 2.56, -2.55, -2.05, 0.01);
for (const x of [-12.6, -11.4]) block(scene, 0x5d6772, x - 0.09, x + 0.09, FLOOR, FLOOR + 0.24, -0.75, -1.3, 0.012);
const roomT = makeTorpedo(1.8, 0.15); placeT(roomT, -12.0, FLOOR + 0.39, -1.02, 0);
const tally = txt(scene, '14 / 15', 0.62, 0.22, -11.5, 3.25, -2.5, { fg: '#ffffff', bg: '#2b2f3a', stroke: null });
// cucheta y escritorito (popa)
block(scene, 0x7a4b2a, -5.4, -3.2, FLOOR, FLOOR + 0.45, -2.5, -1.85, 0.014); block(scene, 0x2f5fa8, -5.35, -3.25, FLOOR + 0.45, FLOOR + 0.58, -2.45, -1.9, 0.012);
block(scene, 0x7a4b2a, -5.4, -3.2, FLOOR + 1.25, FLOOR + 1.32, -2.5, -1.95, 0.012);
// hélice del submarino
const subProp = new THREE.Group(); subProp.position.set(0.55, 2.2, -1.9); scene.add(subProp);
for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.rotation.x = i * 2 * PI / 3; subProp.add(g); const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.22), flat(0xc9a24a)), 0.01); b.position.y = 0.3; g.add(b); }

// --- la red de práctica (x = -23): red colgada, regla, línea verde y la línea roja ---
const NZ = 3.0, NX = -23.4;
const netTex = canvasTex(512, 512, (g, w, h) => { g.strokeStyle = '#6b4a2a'; g.lineWidth = 5; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * w / 16, 0); g.lineTo(i * w / 16, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 16); g.lineTo(w, i * h / 16); g.stroke(); } });
const net = new THREE.Mesh(new THREE.PlaneGeometry(6, 5.2), new THREE.MeshBasicMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide, depthWrite: false })); net.position.set(-23, 3.3, NZ); scene.add(net);
for (let i = 0; i < 7; i++) { const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), flat(0xff7a2a)), 0.012); f.position.set(-26 + i, WS - 0.05, NZ); scene.add(f); }
k.stroke(scene, [[-26, WS - 0.2], [-20, WS - 0.2]], 0.04, false, NZ + 0.01);
const pole = new THREE.Group(); pole.position.set(-24.7, 0, NZ + 0.05); scene.add(pole);
block(pole, 0xffffff, -0.07, 0.07, 0, 5.9, 0.07, -0.07, 0.012);
for (let i = 0; i < 12; i++) block(pole, i % 2 ? 0xd6302a : 0xffffff, -0.075, 0.075, i * 0.5, i * 0.5 + 0.5, 0.075, -0.075, 0.004);
const lineGreen = picture(scene, 6.4, 0.08, -23.1, 3.6, NZ + 0.04, (g, w, h) => { g.fillStyle = '#4fd36a'; for (let i = 0; i < 24; i++) g.fillRect(i * w / 24, 0, w / 48, h); }, 512);
const lineRed = picture(scene, 6.4, 0.08, -23.1, 2.6, NZ + 0.04, (g, w, h) => { g.fillStyle = '#ff4a3a'; for (let i = 0; i < 24; i++) g.fillRect(i * w / 24, 0, w / 48, h); }, 512);
const meter3 = new THREE.Group(); meter3.position.set(-24.35, 3.1, NZ + 0.06); scene.add(meter3);
{ const lab = k.sign('3 m', 0.46, 0.22, { bg: '#ffd23a' }); lab.position.set(0.32, 0, 0.01); meter3.add(lab);
  k.stroke(meter3, [[0, 0.5], [0, -0.5]], 0.035, false, 0.01); k.stroke(meter3, [[-0.08, 0.42], [0, 0.5], [0.08, 0.42]], 0.035, false, 0.01); k.stroke(meter3, [[-0.08, -0.42], [0, -0.5], [0.08, -0.42]], 0.035, false, 0.01); }
const hole = picture(scene, 0.75, 0.75, NX, 2.6, NZ + 0.02, (g, w, h) => { g.strokeStyle = '#6b4a2a'; g.lineWidth = 7; g.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, r0 = w * 0.3, r1 = w * (0.4 + 0.08 * Math.sin(i * 3)); g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * r0, h / 2 + Math.sin(a) * r0); g.lineTo(w / 2 + Math.cos(a + 0.2) * r1, h / 2 + Math.sin(a + 0.2) * r1); g.stroke(); } }, 256);
const pracT = makeTorpedo(1.6, 0.13, { head: 0xf08a24, stripe: 0xffffff });
const netBubbles = makeBubbles(14);

// ocean torpedoes
const oT = [makeTorpedo(), makeTorpedo(), makeTorpedo(), makeTorpedo(), makeTorpedo()];
const OT = [ { x: 6.5, hit: W.torp0 + 0.05, from: -1, to: c[2] }, { x: 9.0, hit: W.deten + 0.15, from: 1.0, to: c[2] }, { x: 3.6, hit: W.pegaban, from: 3.9, to: c[2] },
  { x: 4.8, hit: W.sordo8, from: c[8] - 0.2, to: c[9] }, { x: 6.5, hit: W.sabian - 0.42, from: c[17] - 0.1, to: END + 1, boom: true } ];
function oceanT(tp, t, o) {
  if (t < o.from || t >= o.to) { tp.outer.visible = false; return; }
  tp.outer.visible = true;
  const zc = HZ + NOSE;
  if (t < o.hit) { placeT(tp, o.x, TY, zc + 6 * (o.hit - t), PI / 2, 0, t * 2.5); tp.prop.rotation.x = t * 40; return; }
  if (o.boom) { tp.outer.visible = false; return; }
  const u = t - o.hit;
  placeT(tp, o.x + 0.2 * (1 - Math.exp(-3 * u)), Math.max(0.15, TY - 0.55 * u * u), zc + 0.6 * (1 - Math.exp(-5 * u)), PI / 2 + 0.3 * Math.min(u, 1.5), -Math.min(0.45, 0.6 * u), 0.5 * u);
}
const ringsA = makeRings(2), ringsB = makeRings(2), ringsC = makeRings(2), ringsD = makeRings(2);
const blastE1 = makeBlast(1.1), blastE2 = makeBlast(1.1), blastE3 = makeBlast(1.0);
const trailBub = makeBubbles(26, 0.04), trailBub2 = makeBubbles(18, 0.04);
const clonc1 = txt(scene, 'CLONC', 1.3, 0.45, 3.6, TY + 0.95, HZ + 0.3, { fg: '#ffd23a' });
const clonc2 = txt(scene, 'CLONC', 1.3, 0.45, 4.8, TY + 0.95, HZ + 0.3, { fg: '#ffd23a' });

// =====================================================================================
// BASE (x = 56): oficina, galpón, muelle
// =====================================================================================
surface(scene, tex.tiles({ base: '#cfc8b8', line: '#a9a293', n: 4, seed: 31 }, 14, 5), 34, 11, 66, 0.001, 2.9, true);
// paredes del fondo
surface(scene, tex.stripes({ a: '#e9dcc0', b: '#dfcfae', dot: '#d2bf98', n: 8 }, 3, 1), 6.6, 3.4, 55.6, 1.7, -2.42);
k.plane(scene, 0x7a4b2a, 6.6, 0.12, 55.6, 0.06, -2.4);
surface(scene, tex.stripes({ a: '#9fb3c4', b: '#8ea3b5', dot: '#8ea3b5', n: 10 }, 3, 1), 7.2, 3.4, 62.5, 1.7, -2.42);
block(scene, 0x7a4b2a, 58.85, 59.05, 0, 3.4, -2.42, -2.1, 0.014);
block(scene, 0x4f5662, 52.2, 66.1, 3.4, 3.6, -2.45, -2.0, 0.016);
windowPic(scene, 0.9, 1.0, 52.9, 2.0, -2.38);
{ const fl = picture(scene, 0.62, 0.42, 57.0, 2.95, -2.38, (g, w, h) => { const cols = ['#b22234', '#ffffff']; for (let i = 0; i < 7; i++) { g.fillStyle = cols[i % 2]; g.fillRect(0, i * h / 7, w, h / 7 + 1); } g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, w * 0.42, h * 0.55); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.strokeRect(2, 2, w - 4, h - 4); }); }
// escritorio, papeles, teléfono, archivero
block(scene, 0x8a5a33, 55.2, 57.0, 0.72, 0.84, -0.8, 0.1, 0.016);
for (const x of [55.3, 56.9]) block(scene, 0x6b4426, x - 0.07, x + 0.07, 0, 0.72, -0.75, 0.05, 0.012);
block(scene, 0x6b4426, 55.25, 56.95, 0.3, 0.72, -0.78, -0.65, 0.012);
const deskPaper = picture(scene, 0.42, 0.3, 55.75, 0.845, -0.25, (g, w, h) => { g.fillStyle = '#fffdf5'; g.fillRect(0, 0, w, h); g.fillStyle = '#9aa0a8'; for (let i = 0; i < 5; i++) g.fillRect(18, 22 + i * 30, w - 36, 9); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); }); deskPaper.rotation.x = -PI / 2;
block(scene, 0x2b2f3a, 56.45, 56.75, 0.84, 0.95, -0.55, -0.35, 0.01);
block(scene, 0x6b7480, 52.6, 53.3, 0, 1.25, -2.38, -1.8, 0.016);
for (const y of [0.35, 0.75, 1.1]) block(scene, 0x8a929c, 52.75, 53.15, y - 0.06, y + 0.06, -1.79, -1.77, 0.006);
// blanco de tiro (los agujeros lejos del centro)
const target = picture(scene, 1.05, 1.05, 54.25, 1.95, -2.38, (g, w, h) => { const cols = ['#ffffff', '#d6302a']; for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % 2]; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 6 - i * 19, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 6, 0, 7); g.stroke(); });
const holesT = [[0.36, 0.33], [-0.3, 0.27], [0.27, -0.38], [-0.4, -0.2]].map(([dx, dy]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), INK); m.position.set(54.25 + dx, 1.95 + dy, -2.36); scene.add(m); return m; });
// pizarrón con el dibujo del tiro
const BX0 = 58.0, BY0 = 1.9, BZ0 = -2.37;
block(scene, 0x7a4b2a, BX0 - 0.9, BX0 + 0.9, BY0 - 0.64, BY0 + 0.64, BZ0 - 0.03, BZ0 - 0.06, 0.014);
k.plane(scene, 0x2f5a46, 1.7, 1.18, BX0, BY0, BZ0);
const chalk = basic(0xf4f1e8);
const shipTop = picture(scene, 1.3, 0.26, BX0, BY0 + 0.36, BZ0 + 0.005, (g, w, h) => { g.fillStyle = '#c9ced6'; g.beginPath(); g.moveTo(8, h / 2); g.quadraticCurveTo(w * 0.1, 6, w * 0.25, 6); g.lineTo(w - 30, 6); g.quadraticCurveTo(w - 4, h / 2, w - 30, h - 6); g.lineTo(w * 0.25, h - 6); g.quadraticCurveTo(w * 0.1, h - 6, 8, h / 2); g.fill(); g.strokeStyle = '#f4f1e8'; g.lineWidth = 6; g.stroke(); }, 256);
const chalkArrow = (x0, y0, ang, len) => { const g = new THREE.Group(); g.position.set(x0, y0, BZ0 + 0.008); g.rotation.z = ang; scene.add(g);
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.03), chalk); shaft.geometry.translate(0.5, 0, 0); g.add(shaft);
  const head = new THREE.Group(); g.add(head); for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.03), chalk); b.geometry.translate(-0.06, 0, 0); b.rotation.z = s * 0.6; head.add(b); }
  return { g, shaft, head, len }; };
const arrA = chalkArrow(BX0 - 0.8, BY0 - 0.1, 0.45, 0.75), arrA2 = chalkArrow(BX0 + 0.8, BY0 - 0.05, PI - 0.5, 0.6), arrB = chalkArrow(BX0 + 0.05, BY0 - 0.5, PI / 2, 0.7);
const setArrow = (a, s) => { a.g.visible = s > 0.01; a.shaft.scale.x = Math.max(s * a.len, 0.001); a.head.position.x = s * a.len; a.head.visible = s > 0.3; };
const starA = mark(scene, 'v', 0.2, BX0 - 0.18, BY0 + 0.1, BZ0 + 0.01), starA2 = mark(scene, 'v', 0.2, BX0 + 0.33, BY0 + 0.1, BZ0 + 0.01);
const sq90 = new THREE.Group(); sq90.position.set(BX0 + 0.05, BY0 + 0.21, BZ0 + 0.01); scene.add(sq90);
{ const a = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.022), chalk); a.position.set(0.06, -0.1, 0); sq90.add(a); const b = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 0.1), chalk); b.position.set(0.12, -0.05, 0); sq90.add(b); }
const lab90 = txt(scene, '90°', 0.32, 0.18, BX0 - 0.47, BY0 - 0.42, BZ0 + 0.01, { fg: '#f4f1e8', stroke: null });
const labPerf = txt(scene, 'PERFECTO', 0.75, 0.18, BX0 + 0.44, BY0 - 0.49, BZ0 + 0.01, { fg: '#5fd36a', stroke: '#1e3a2e' });
const xB = mark(scene, 'x', 0.3, BX0 + 0.05, BY0 + 0.22, BZ0 + 0.015);
const pencil = new THREE.Group(); scene.add(pencil);
{ const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8), flat(0xffd23a)), 0.006); pencil.add(p); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 8), flat(0xf0c890)); tip.position.y = -0.135; pencil.add(tip); }

// galpón: mesa larga con el torpedo desarmado
block(scene, 0x9a6638, 61.4, 64.6, 0.78, 0.86, -0.95, 0.0, 0.016);
for (const x of [61.5, 64.5]) block(scene, 0x7a4b2a, x - 0.06, x + 0.06, 0, 0.78, -0.9, -0.05, 0.012);
const tableT = makeTorpedo(1.8, 0.15); placeT(tableT, 63.0, 1.01, -0.45, 0);
const parts = [[62.0, 0.0], [62.35, 0.12], [63.7, 0.1], [64.05, 0.0], [62.65, -0.05]].map(([x, z], i) => { const m = outlined(new THREE.Mesh(i % 2 ? new THREE.TorusGeometry(0.05, 0.018, 6, 14) : new THREE.CylinderGeometry(0.035, 0.035, 0.16, 10), flat(i % 2 ? 0xb9bec8 : 0xc9a24a)), 0.006); m.position.set(x, 0.9, z - 0.2); if (!(i % 2)) m.rotation.z = PI / 2; else m.rotation.x = PI / 2; scene.add(m); return m; });
const shelf = []; for (const x of [60.2, 65.4]) { block(scene, 0x6b7480, x - 0.45, x + 0.45, 0, 1.9, -2.38, -1.95, 0.014); for (const y of [0.6, 1.2]) block(scene, 0x8a929c, x - 0.45, x + 0.45, y - 0.03, y + 0.03, -1.95, -1.9, 0.006); }

// muelle: agua atrás, grúa, submarino en superficie, torpedos nuevos
const dockWater = surface(scene, tex.stripes({ a: '#3f8fc8', b: '#4b9ad2', dot: '#77b9e2', n: 8 }, 10, 6), 70, 30, 75, -0.3, -17, true);
block(scene, 0xb9b2a2, 52, 90, -0.6, 0.0, -2.0, -2.45, 0.02);
for (const x of [67.2, 74.8]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.32, 12), flat(0x2b2f3a)), 0.012); b.position.set(x, 0.16, -1.75); scene.add(b); }
for (const [x, y, s] of [[60, 7.5, 1.2], [68, 8.6, 1], [77, 7.8, 1.3], [85, 9, 1]]) k.cloud(x, y, -16, s);
k.birds([[64, 6.5, 0], [74, 7.2, 5]], -12);
{ const hl = new THREE.Mesh(new THREE.CircleGeometry(14, 40), basic(0x9cc7a8)); hl.scale.y = 0.18; hl.position.set(80, -0.2, -26); scene.add(hl); }
/** Grúa: mástil, pluma hacia (dx, dz), cable con gancho. */
function makeCrane(x, z, H, dx, dz, len, { color = 0xe0b030 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  block(g, 0x5d6772, -0.45, 0.45, 0, 0.25, 0.45, -0.45, 0.016);
  block(g, color, -0.17, 0.17, 0.25, H, 0.17, -0.17, 0.02);
  const lat = picture(g, 0.3, H - 0.4, 0, (H + 0.25) / 2, 0.18, (q, w, h) => { q.strokeStyle = '#1e1428'; q.lineWidth = 6; const n = Math.round(h / w); for (let i = 0; i < n; i++) { q.beginPath(); q.moveTo(0, i * w); q.lineTo(w, (i + 1) * w); q.moveTo(w, i * w); q.lineTo(0, (i + 1) * w); q.stroke(); } }, 64);
  const ang = Math.atan2(dz, dx); const jib = new THREE.Group(); jib.position.y = H; jib.rotation.y = -ang; g.add(jib);
  block(jib, color, -0.4, len, -0.12, 0.12, 0.12, -0.12, 0.016);
  block(jib, 0x5d6772, -0.9, -0.4, -0.3, 0.1, 0.3, -0.3, 0.016);
  const tip = V(x + dx * len, H - 0.12, z + dz * len);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), INK); cable.geometry.translate(0, -0.5, 0); cable.position.copy(tip); scene.add(cable);
  const hook = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 6, 14, PI * 1.4), flat(0x2b2f3a)), 0.006); scene.add(hook);
  return { g, tip, setHook(y) { cable.scale.y = Math.max(tip.y - y, 0.01); hook.position.set(tip.x, y - 0.06, tip.z); } };
}
const dockCrane = makeCrane(DX, -1.6, 4.6, 0, -1, 3.0);
/** Submarino en superficie (casco medio hundido, cubierta, torre). axis 'x' o 'z'. */
function makeSurfSub(len, axis) {
  const g = new THREE.Group(); scene.add(g);
  const hull = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.8, len, 10, 24), flat(0x4f5b66)), 0.025); hull.rotation.z = PI / 2; g.add(hull);
  block(g, 0x6b7480, -len / 2, len / 2, 0.55, 0.66, 0.42, -0.42, 0.014);
  block(g, 0x3f4a55, -0.9, 0.9, 0.6, 1.7, 0.35, -0.35, 0.02); block(g, 0x2b2f3a, -0.95, 0.95, 1.65, 1.75, 0.38, -0.38, 0.012);
  const per = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8), flat(0x6b7480)), 0.008); per.position.set(-0.3, 2.3, 0); g.add(per);
  const num = txt(g, 'SS', 0.6, 0.32, 0.0, 1.15, 0.36, { fg: '#ffffff', stroke: null }); num.rotation.y = 0;
  if (axis === 'z') g.rotation.y = -PI / 2;
  return g;
}
const dockSub = makeSurfSub(9, 'x'); dockSub.position.set(DX + 2.6, -0.2, -4.6);
const capT = makeTorpedo(1.8, 0.15);                  // el torpedo que trae el capitán (cuelga de la grúa)
const newT = [66.2, 68.2, 70.2].map(x => { const tp = makeTorpedo(1.7, 0.15); placeT(tp, x + 0.85, 0.42, 0.5, 0); return tp; });
const cradles = [66.2, 68.2, 70.2].map(x => { for (const dx of [0.4, 1.3]) block(scene, 0x5d6772, x + dx - 0.07, x + dx + 0.07, 0, 0.3, 0.75, 0.25, 0.01); });
const septTags = newT.map((tp, i) => { const s = k.sign('SEPT. 1943', 0.62, 0.17, { bg: '#ffd23a' }); s.position.set(66.2 + i * 2.0 + 0.85, 0.72, 0.62); scene.add(s); return s; });
const loadT = makeTorpedo(1.7, 0.15);

// =====================================================================================
// ISLA (x = 121): mar, acantilado, submarino, lancha; muelle de pruebas a la derecha
// =====================================================================================
const seaTex = tex.stripes({ a: '#3f8fc8', b: '#4b9ad2', dot: '#77b9e2', n: 8 }, 14, 14);
surface(scene, seaTex, 90, 60, 130, 0.0, 0, true);
const cliffCols = [0xb5523a, 0xa8472f, 0xc0603f, 0xad4c34, 0xb85a3c];
[[110, 114.5, 5.6], [114.5, 118.2, 6.5], [118.2, 121.0, 6.0], [121.0, 124.4, 7.0], [124.4, 127.6, 6.2], [127.6, 130.8, 5.4]].forEach(([x0, x1, h], i) => {
  block(scene, cliffCols[i % 5], x0, x1, -0.5, h, -7.0 - (i % 2) * 0.25, -12, 0.03);
  const fz = -7.0 - (i % 2) * 0.25 + 0.012;
  picture(scene, x1 - x0, h, (x0 + x1) / 2, h / 2 - 0.25, fz, (g, w, hh) => { const r = rng(40 + i); g.strokeStyle = 'rgba(60,15,10,0.45)'; g.lineWidth = 6;
    for (let j = 1; j < 7; j++) { g.beginPath(); const y = j * hh / 7 + (r() - 0.5) * 20; g.moveTo(0, y); for (let s = 1; s <= 6; s++) g.lineTo(s * w / 6, y + (r() - 0.5) * 26); g.stroke(); }
    g.strokeStyle = 'rgba(40,10,8,0.6)'; g.lineWidth = 5; for (let j = 0; j < 3; j++) { let x = r() * w, y = r() * hh * 0.5; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 4; s++) { x += (r() - 0.5) * 40; y += 40 + r() * 40; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = 'rgba(255,200,160,0.25)'; for (let j = 0; j < 10; j++) { g.beginPath(); g.ellipse(r() * w, r() * hh, 18 + r() * 30, 8 + r() * 10, 0, 0, 7); g.fill(); } }, 384).material.depthWrite = false;
  for (let j = 0; j < 4; j++) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.45 + (j % 2) * 0.2, 12, 10), flat(j % 2 ? 0x5fae4d : 0x4f9a45)), 0.02); b.position.set(x0 + (j + 0.5) * (x1 - x0) / 4, h + 0.15, -7.6 - (j % 2) * 0.5); b.scale.y = 0.7; scene.add(b); }
});
for (const [x, y, s] of [[110, 9, 1.2], [118, 10.5, 1], [127, 9.5, 1.3], [136, 10.8, 1.1], [145, 9.2, 1.2], [153, 10.4, 1]]) k.cloud(x, y, -16, s);
k.birds([[118, 8.4, 0], [126, 9.2, 4], [140, 8.6, 8], [148, 8.8, 2]], -10);
const isSub = makeSurfSub(7.5, 'z'); isSub.position.set(IX, -0.2, 5.5);
isSub.children.forEach(m => { if (m.geometry && m.geometry.type === 'CylinderGeometry') m.visible = false; });
const foam = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false })); m.geometry.translate(0, 0.5, 0); m.rotation.x = -PI / 2; m.visible = false; scene.add(m); return m; });
const iT = [makeTorpedo(), makeTorpedo(), makeTorpedo()];
const IT = [{ x: IX - 0.8, t0: W.disparan, hit: W.explotan }, { x: IX + 0.85, t0: W.disparan + 0.5, hit: W.explotan + 0.42 }, { x: IX + 0.05, t0: W.disparan + 1.05, hit: W.tercero + 0.12, stick: true }];
const CLZ = -7.0, ISZ0 = 1.4;
const blastI1 = makeBlast(1.2, { under: false }), blastI2 = makeBlast(1.2, { under: false });
const rocks = Array.from({ length: 10 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.09 + (i % 3) * 0.04, 0), flat(0xa8472f)), 0.008); m.visible = false; m.userData = { vx: ((i * 7) % 5 - 2) * 0.35, vy: 1.4 + (i % 4) * 0.5, b: i % 2 }; scene.add(m); return m; });
const splash = Array.from({ length: 2 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.45, 1, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.geometry.translate(0, 0.5, 0); m.visible = false; scene.add(m); return m; });
const ringsI = makeRings(2, 0.18);
const clonc3 = txt(scene, 'CLONC', 0.8, 0.28, IX - 0.3, 0.95, CLZ + 0.45, { fg: '#ffd23a' });
// lancha
const launch = new THREE.Group(); scene.add(launch);
{ block(launch, 0xf4f1e8, -1.15, 1.15, -0.1, 0.32, 0.45, -0.45, 0.02); block(launch, 0xd6402e, -1.15, 1.15, 0.12, 0.2, 0.46, -0.46, 0.006); block(launch, 0x8a5a33, -1.05, 1.05, 0.3, 0.34, 0.38, -0.38, 0.01);
  const bow = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.7, 4), flat(0xf4f1e8)), 0.02); bow.rotation.z = -PI / 2; bow.rotation.x = PI / 4; bow.position.set(1.5, 0.11, 0); bow.scale.set(1, 1, 0.75); launch.add(bow); }
// muelle de pruebas
block(scene, 0xa9a293, 130.6, 153, -0.5, 0.1, -7.2, 2.5, 0.02);
surface(scene, tex.tiles({ base: '#c9c2b2', line: '#a59e8c', n: 4, seed: 41 }, 10, 4), 22.4, 9.7, 141.8, 0.102, -2.35, true);
const testCrane = makeCrane(134.0, -4.2, 8.0, 1, 0, 3.6, { color: 0xe0b030 });
const sign27 = k.sign('27 m', 0.95, 0.42, { bg: '#ffffff', fg: '#d6302a' }); sign27.position.set(134.0, 4.3, -3.98); scene.add(sign27);
{ const ar = new THREE.Group(); ar.position.set(134.62, 4.1, -4.0); scene.add(ar); k.stroke(ar, [[0, 3.7], [0, -3.85]], 0.04, false, 0); k.stroke(ar, [[-0.1, 3.58], [0, 3.7], [0.1, 3.58]], 0.04, false, 0); k.stroke(ar, [[-0.1, -3.73], [0, -3.85], [0.1, -3.73]], 0.04, false, 0); }
const PLX = 137.6, PLZ = -4.2;
block(scene, 0x6b7480, PLX - 0.6, PLX + 0.6, 0.1, 0.24, PLZ + 0.6, PLZ - 0.6, 0.016);
for (let i = 0; i < 6; i++) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), flat(0xe6d29a)), 0.008); m.position.set(PLX - 1.0 + (i % 3) * 0.12, 0.18, PLZ + 0.9 + Math.floor(i / 3) * 0.12); scene.add(m); }
const dropHead = new THREE.Group(); scene.add(dropHead);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.6, 20), flat(0x5d6772)), 0.014); b.position.y = 0.55; dropHead.add(b);
  const n = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 12, 0, PI * 2, PI / 2, PI / 2), flat(0x5d6772)), 0.014); n.position.y = 0.25; dropHead.add(n);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.283, 0.025, 6, 22), INK); band.rotation.x = PI / 2; band.position.y = 0.7; dropHead.add(band);
  const lab = txt(dropHead, 'ARENA', 0.5, 0.17, 0, 0.5, 0.285, { fg: '#ffd23a' }); }
const ringsP = makeRings(2, 0.25); const puffP = k.puffs(6), puffP2 = k.puffs(6);
// pizarra de palitos
const TBX = 141.9, TBY = 1.7, TBZ = -5.0;
for (const dx of [-1.05, 1.05]) block(scene, 0x7a4b2a, TBX + dx - 0.05, TBX + dx + 0.05, 0.1, TBY + 0.7, TBZ - 0.02, TBZ - 0.12, 0.01);
block(scene, 0x2f5a46, TBX - 1.15, TBX + 1.15, TBY - 0.68, TBY + 0.68, TBZ - 0.01, TBZ - 0.06, 0.02);
txt(scene, 'DE FRENTE', 0.9, 0.2, TBX, TBY + 0.47, TBZ + 0.005, { fg: '#f4f1e8', stroke: null });
txt(scene, 'DE COSTADO', 0.9, 0.2, TBX, TBY - 0.07, TBZ + 0.005, { fg: '#f4f1e8', stroke: null });
const ROW1 = 'xxvxxxvxxv', ROW2 = 'vvvvxvvvvv';
const marks1 = [...ROW1].map((kd, i) => mark(scene, kd, 0.17, TBX - 0.9 + i * 0.2, TBY + 0.24, TBZ + 0.008));
const marks2 = [...ROW2].map((kd, i) => mark(scene, kd, 0.17, TBX - 0.9 + i * 0.2, TBY - 0.31, TBZ + 0.008));
// la cabeza cortada al medio (vertical, nariz abajo): guía, aguja, detonador
const MX = 145.4, MZ = -3.0, MY = 1.55;
for (const dx of [-0.75, 0.75]) block(scene, 0x5d6772, MX + dx - 0.05, MX + dx + 0.05, 0.1, MY + 0.2, MZ - 0.05, MZ - 0.25, 0.01);
block(scene, 0x5d6772, MX - 0.8, MX + 0.8, MY + 0.15, MY + 0.22, MZ - 0.05, MZ - 0.25, 0.01);
block(scene, 0x5d6772, MX - 0.85, MX + 0.85, 0.1, 0.18, MZ + 0.2, MZ - 0.6, 0.012);
const model = new THREE.Group(); model.position.set(MX, MY, MZ); scene.add(model);
{ const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.3, 40, 1, true, PI / 2, PI), flat(0x5d6772)); sh.position.y = 0.1; model.add(sh);
  const shi = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 1.3, 40, 1, true, PI / 2, PI), flat(0xe9e2cf, { side: THREE.BackSide })); shi.position.y = 0.1; model.add(shi);
  const n = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 16, PI / 2, PI, PI / 2, PI / 2), flat(0x5d6772)); n.position.y = -0.55; model.add(n);
  const ni = new THREE.Mesh(new THREE.SphereGeometry(0.57, 32, 16, PI / 2, PI, PI / 2, PI / 2), flat(0xe9e2cf, { side: THREE.BackSide })); ni.position.y = -0.55; model.add(ni);
  block(model, INK, -0.64, 0.64, 0.73, 0.77, 0.03, -0.62, 0); for (const s of [-1, 1]) block(model, INK, s * 0.62 - 0.02, s * 0.62 + 0.02, -0.55, 0.75, 0.03, -0.01, 0); }
const rails = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.1, 0.05, -0.15); model.add(g); block(g, 0x8a929c, -0.022, 0.022, -0.3, 0.42, 0.03, -0.03, 0.006); return g; });
const pin = new THREE.Group(); model.add(pin);
{ const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 10), flat(0xdfe5ec)), 0.008); pin.add(sh); const tp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 10), flat(0xdfe5ec)), 0.006); tp.rotation.x = PI; tp.position.y = -0.21; pin.add(tp);
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 14), INK); s.rotation.x = PI / 2; s.position.y = 0.2 + i * 0.045; pin.add(s); } }
const det = new THREE.Group(); det.position.set(0, -0.48, -0.15); model.add(det);
{ const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 16), flat(0xffd23a)), 0.01); det.add(d); const cap = new THREE.Mesh(new THREE.CircleGeometry(0.05, 14), basic(0xd6302a)); cap.rotation.x = -PI / 2; cap.position.y = 0.072; det.add(cap); }
const xPin = mark(scene, 'x', 0.26, MX + 0.2, MY + 0.28, MZ + 0.2);
const jolt = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.22), basic(0xffffff)); m.position.set(MX + (i - 1.5) * 0.28, MY - 1.1, MZ + 0.3); m.rotation.z = (i - 1.5) * 0.35; m.visible = false; scene.add(m); return m; });
// banco con cajón
const BKX = 149.0, BKZ = -2.3;
block(scene, 0x9a6638, BKX - 0.85, BKX + 0.85, 0.82, 0.92, BKZ + 0.45, BKZ - 0.45, 0.016);
block(scene, 0x8a5a33, BKX - 0.8, BKX + 0.8, 0.1, 0.82, BKZ + 0.4, BKZ - 0.42, 0.016);
const drawer = new THREE.Group(); drawer.position.set(BKX, 0.58, BKZ + 0.41); scene.add(drawer);
{ block(drawer, 0xc99a5a, -0.42, 0.42, -0.15, 0.15, 0.04, 0.0, 0.012); block(drawer, 0xb98a4a, -0.4, 0.4, -0.13, 0.11, 0.0, -0.5, 0.01);
  const kn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x2b2f3a)), 0.006); kn.position.set(0, 0, 0.07); drawer.add(kn); }
for (const [x, y] of [[BKX - 0.5, 1.0], [BKX + 0.35, 0.98]]) { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.16), flat(0x6b7480)), 0.008); m.position.set(x, y, BKZ - 0.1); scene.add(m); }

// ---------------- personajes (azul = submarinos; blanco = cuartel y expertos) ----------------
const cap = makeToon({ shirt: 0x2f5fa8, hair: 0x2b2118, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(cap.root);
const ofi = makeToon({ shirt: 0xf4f1e8, hair: 0x9aa0a8, hat: { type: 'kepi', color: 0xf4f1e8 }, detail: ['collar', 'buttons', 'badge'], trim: 0x1b2440 }); scene.add(ofi.root);
const ex1 = makeToon({ shirt: 0xffffff, hair: 0x6b4a2a, detail: ['collar', 'tie'], trim: 0xe6e6e6 }); scene.add(ex1.root);
const ex2 = makeToon({ shirt: 0xffffff, hair: 0x23262d, mustache: true, detail: ['collar', 'tie'], trim: 0xe6e6e6 }); scene.add(ex2.root);
const tes = makeToon({ shirt: 0x2f5fa8, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xffffff, band: 0x1b2440 }, detail: ['collar', 'belt'], trim: 0xffffff }); scene.add(tes.root);
const mar = makeToon({ shirt: 0x2f5fa8, hair: 0x23262d, hat: { type: 'boater', color: 0xffffff, band: 0x1b2440 }, detail: ['collar', 'belt'], trim: 0xffffff }); scene.add(mar.root);
const screw = new THREE.Group(); scene.add(screw);
{ const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 8), flat(0xd6402e)), 0.006); screw.add(h); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6), basic(0xb9bec8)); s.position.y = -0.12; screw.add(s); }
const report = picture(scene, 0.34, 0.44, 0, 0, 0, (g, w, h) => { g.fillStyle = '#fffdf5'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#1e1428'; g.font = '800 30px Montserrat'; g.textAlign = 'center'; g.fillText('INFORME', w / 2, 44); g.fillStyle = '#9aa0a8'; for (let i = 0; i < 6; i++) g.fillRect(26, 74 + i * 36, w - 52, 10); }, 256);
const strike = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.016), basic(0xd6302a)); strike.geometry.translate(0.5, 0, 0); scene.add(strike);
const newLine = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.014), basic(0x2f5fa8)); newLine.geometry.translate(0.5, 0, 0); scene.add(newLine);
const bangOfi = k.glyph('!', '#ffd23a', 0.36), qEx = [k.glyph('?', '#ffd23a', 0.3), k.glyph('?', '#ffd23a', 0.3)], bangTes = k.glyph('!', '#ffd23a', 0.32), qOfi = k.glyph('?', '#ffd23a', 0.3);
const sweat = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.008); sweat.scale.y = 1.4; scene.add(sweat);

// =====================================================================================
// posar todo
// =====================================================================================
function poseOcean(t) {
  const on = OCEAN(t);
  bgSea.visible = on; bgSky.visible = !on;
  surfTex.offset.set(t * 0.02, t * 0.01);
  rays.forEach((m, i) => { m.material.opacity = 0.07 + 0.05 * Math.sin(t * 0.9 + i * 1.7); m.rotation.z = 0.32 + 0.03 * Math.sin(t * 0.5 + i); });
  weeds.forEach((segs, j) => segs.forEach((s, i) => { s.rotation.z = (0.12 + 0.05 * i) * Math.sin(t * 1.6 + j * 1.1 + i * 0.4); s.rotation.x = 0.05 * Math.sin(t * 1.3 + j); }));
  fish.forEach(f => { const i = f.i, span = 34, sp = 0.9 + (i % 3) * 0.25, dir = i % 2 ? 1 : -1; const u = ((t * sp + i * 5.3) % span + span) % span;
    const x = dir > 0 ? -26 + u : 22 - u; f.g.position.set(x, 1.0 + (i % 4) * 0.9 + 0.1 * Math.sin(t * 3 + i), [3.2, 5.6, 1.6, 4.4][i % 4] + (i > 3 ? -0.3 : 0)); f.g.rotation.y = dir > 0 ? 0 : PI; f.tl.rotation.y = 0.5 * Math.sin(t * 12 + i); });
  gauges.forEach((n, i) => { n.rotation.z = 0.6 * Math.sin(t * (1.3 + i * 0.4) + i) + (t > c[1] && t < c[2] ? 0.3 * Math.sin(t * 20) : 0); });
  redLamp.material.color.set(Math.sin(t * 6) > 0 ? 0xff4a3a : 0x7a1a1a);
  subProp.rotation.x = t * 3.2;
  OT.forEach((o, i) => oceanT(oT[i], t, o));
  // anillos, explosiones, burbujas
  ringsA(t, OT[0].hit, OT[0].x, TY, HZ + 0.03); ringsB(t, OT[1].hit, OT[1].x, TY, HZ + 0.03); ringsC(t, OT[2].hit, OT[2].x, TY, HZ + 0.03); ringsD(t, OT[3].hit, OT[3].x, TY, HZ + 0.03);
  vis(clonc1, popIn(t, OT[2].hit, OT[2].hit + 1.1)); vis(clonc2, popIn(t, OT[3].hit, OT[3].hit + 1.1));
  blastE1(t, W.dos0, 5.5, TY - 0.3, HZ); blastE2(t, W.explo0 + 0.05, 10.6, TY - 0.2, HZ); blastE3(t, OT[4].hit, OT[4].x, TY, HZ);
  const tr = OT.find(o => t >= o.from && t < o.to && t < o.hit);
  if (tr) trailBub.run(t, tr.from, tr.hit, (tb, o) => o.set(tr.x - 0.05, TY + 0.05, HZ + NOSE + 6 * (tr.hit - tb) + 0.9), { life: 0.9, rise: 0.5, spread: 0.12 }); else trailBub.hide();
  // la red de práctica
  const pOn = t >= c[6] - 0.1 && t < c[7] + 1;
  pracT.outer.visible = pOn;
  const pz = 9.0 - 4.0 * (t - c[6]);
  if (pOn) { placeT(pracT, NX, 2.6, pz, PI / 2, 0, t * 2); pracT.prop.rotation.x = t * 40; }
  const tNet = c[6] + (9.0 - NZ - 0.85) / 4.0;          // la nariz llega a la red
  vis(hole, t >= c[6] - 0.1 && t < c[9] ? back(lin(t, tNet, tNet + 0.25)) : 0);
  net.position.z = NZ - (t > tNet ? 0.14 * Math.exp(-3 * (t - tNet)) * Math.abs(Math.sin((t - tNet) * 9)) : 0);
  vis(lineGreen, 1); vis(lineRed, popIn(t, W.vieron - 0.1, END + 5)); vis(meter3, popIn(t, W.tres6 - 0.15, END + 5));
  if (pOn && t < c[6] + 3.6) netBubbles.run(t, c[6] - 0.1, c[6] + 3.6, (tb, o) => o.set(NX - 0.05, 2.65, 9.0 - 4.0 * (tb - c[6]) + 0.85), { life: 0.9, rise: 0.5, spread: 0.1 }); else netBubbles.hide();
  // el torpedo de la sala (lo desarma el capitán)
  const unscrew = t > W.arreglaban - 0.1 && t < c[8] ? prog(t, W.arreglaban - 0.1, W.cuenta) : 0;
  roomT.headG.position.x = 1.8 * 0.31 + 0.12 * unscrew; roomT.headG.rotation.x = 3 * unscrew;
  vis(tally, 1);
  // fondo de torpedos visible siempre
}
function poseBase(t) {
  // pizarrón: flechas que se dibujan
  const drawn15 = t >= c[15] - 0.1;
  setArrow(arrA, drawn15 ? 1 : prog(t, W.fallaban - 0.3, W.fallaban + 0.2)); setArrow(arrA2, drawn15 ? 1 : prog(t, W.fallaban + 0.05, W.fallaban + 0.5));
  vis(starA, drawn15 ? 1 : popIn(t, W.fallaban + 0.25, END + 5) * (t > c[3] - 0.1 ? 1 : 0)); vis(starA2, drawn15 ? 1 : popIn(t, W.fallaban + 0.55, END + 5) * (t > c[3] - 0.1 ? 1 : 0));
  setArrow(arrB, drawn15 ? 1 : prog(t, W.perfectos - 0.5, W.perfectos - 0.05));
  vis(sq90, drawn15 ? 1 : popIn(t, W.perfectos - 0.1, END + 5) * (t > c[3] ? 1 : 0)); vis(lab90, drawn15 ? 1 : popIn(t, W.angulo - 0.1, END + 5) * (t > c[3] ? 1 : 0));
  vis(labPerf, drawn15 ? 1 : popIn(t, W.perfectos, END + 5) * (t > c[3] ? 1 : 0));
  const xs = drawn15 ? 1 : back(lin(t, W.frente3 - 0.15, W.frente3 + 0.15)) * (t > c[3] ? 1 : 0); vis(xB, xs);
  // grúa del muelle: saca el torpedo del capitán (18,6-19,6) y baja uno nuevo (62-64,5)
  let hookY = 2.6;
  if (t < c[16] - 0.5) {
    const up = prog(t, CUT_DOCK, CUT_DOCK + 0.9);
    hookY = lerp(2.2, 3.5, up) + 0.04 * Math.sin(t * 3);
    capT.outer.visible = t > CUT_DOCK - 0.1 && t < c[6]; placeT(capT, DX, hookY - 0.25, -4.6 + 3.0 * 0, 0, 0, 0.05 * Math.sin(t * 2.3)); capT.outer.position.z = dockCrane.tip.z;
    loadT.outer.visible = false;
  } else {
    capT.outer.visible = false;
    const dn = prog(t, W.septiembre, W.arreglados + 0.4); hookY = lerp(3.2, 1.0, dn);
    loadT.outer.visible = true; placeT(loadT, DX, hookY - 0.25, dockCrane.tip.z, 0, 0, 0.04 * Math.sin(t * 2));
  }
  dockCrane.setHook(hookY);
  // galpón: piezas que se separan
  const sep = prog(t, W.desarman - 0.2, W.desarman + 0.4);
  tableT.headG.position.x = 1.8 * 0.31 + 0.35 * sep; tableT.headG.rotation.z = 0.0;
  parts.forEach((m, i) => vis(m, sep * (1 + 0.05 * Math.sin(t * 5 + i))));
  dockWater.material.map.offset.set(t * 0.03, t * 0.01);
  newT.forEach(tp => { tp.outer.visible = t >= c[15]; });
  septTags.forEach((s, i) => { s.visible = t >= c[15]; s.rotation.z = 0.05 * Math.sin(t * 2 + i); s.scale.setScalar(t > W.septiembre - 0.2 && t < c[17] ? 1 + 0.12 * win(t, W.septiembre + i * 0.25, W.septiembre + i * 0.25 + 0.5, 0.2) : 1); });
  // lápiz del oficial
  pencil.visible = t >= c[15] - 0.1 && t < c[17];
}
function poseIsla(t) {
  seaTex.offset.set(t * 0.03, t * 0.015);
  isSub.position.y = -0.2 + 0.04 * Math.sin(t * 1.4); isSub.rotation.z = 0.015 * Math.sin(t * 1.1);
  // lancha
  const lx = lerp(IX - 9, IX - 1.5, prog(t, W.tercero - 0.2, W.recuperan - 0.1));
  launch.position.set(lx, 0.02 * Math.sin(t * 2.2), -5.6); launch.rotation.z = 0.02 * Math.sin(t * 1.7);
  launch.updateMatrixWorld();
  // torpedos contra el acantilado
  IT.forEach((o, i) => {
    const tp = iT[i], on = t >= o.t0 && t < c[11] + 0.5;
    foam[i].visible = on && t < o.hit + 0.8;
    if (!on) { tp.outer.visible = false; return; }
    const sp = (ISZ0 - (CLZ + NOSE)) / (o.hit - o.t0);
    let z = t < o.hit ? ISZ0 - sp * (t - o.t0) : CLZ + NOSE;
    if (foam[i].visible) { foam[i].position.set(o.x, 0.012, ISZ0); foam[i].scale.y = Math.max(ISZ0 - z, 0.01); foam[i].material.opacity = 0.85 * (t < o.hit ? 1 : 1 - lin(t, o.hit, o.hit + 0.8)); }
    if (o.stick) {
      if (t < o.hit) { tp.outer.visible = true; placeT(tp, o.x, 0.05, z, PI / 2, 0, t * 2); tp.prop.rotation.x = t * 40; tp.headG.position.x = 1.6 * 0.31; tp.headG.rotation.set(0, 0, 0); }
      else if (t < W.recuperan) { tp.outer.visible = true; const u = t - o.hit; placeT(tp, o.x, 0.05 + 0.25 * prog(t, o.hit, o.hit + 0.4), CLZ + NOSE - 0.25, PI / 2, 0.22 * prog(t, o.hit, o.hit + 0.4) + 0.05 * Math.exp(-4 * u) * Math.sin(u * 30), 0); }
      else { // la lancha lo saca: queda partido
        const u = prog(t, W.recuperan, W.recuperan + 0.7);
        tp.outer.visible = true; launch.getWorldPosition(T.c);
        placeT(tp, lerp(o.x, T.c.x - 0.1, u), lerp(0.3, 0.58, u) + 0.3 * Math.sin(PI * u), lerp(CLZ + NOSE - 0.25, T.c.z + 0.2, u), lerp(PI / 2, 0, u), lerp(0.22, 0, u), 0);
        tp.headG.position.x = 1.6 * 0.31 + 0.12 * prog(t, W.partido - 0.3, W.partido + 0.1); tp.headG.rotation.z = -0.45 * prog(t, W.partido - 0.3, W.partido + 0.1);
      }
    } else { tp.outer.visible = t < o.hit; if (tp.outer.visible) { placeT(tp, o.x, 0.05, z, PI / 2, 0, t * 2); tp.prop.rotation.x = t * 40; } }
  });
  blastI1(t, IT[0].hit, IT[0].x, 0.6, CLZ); blastI2(t, IT[1].hit, IT[1].x, 0.6, CLZ);
  splash.forEach((m, i) => { const u = (t - IT[i].hit) / 1.3; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(IT[i].x, 0, CLZ + 0.3); m.scale.set(1 + u, 2.6 * Math.sin(PI * Math.min(u * 1.3, 1)), 1 + u); m.material.opacity = 0.85 * (1 - u); });
  rocks.forEach((m, i) => { const o = IT[m.userData.b], u = t - o.hit; m.visible = u > 0 && u < 1.3; if (!m.visible) return; m.position.set(o.x + m.userData.vx * u, 1.0 + m.userData.vy * u - 4.5 * u * u, CLZ + 0.3 + 0.5 * u); m.rotation.set(u * 6, u * 4, 0); });
  ringsI(t, IT[2].hit, IT[2].x, 0.3, CLZ + 0.04); vis(clonc3, popIn(t, IT[2].hit, IT[2].hit + 1.0));
  // grúa de pruebas: la cabeza con arena cae sobre la placa
  const tFall = W.arena, tImp = W.veinti - 0.05, g = 2 * (7.0 - 0.24) / ((tImp - tFall) ** 2);
  let hy;
  if (t < tFall) hy = 7.0 + 0.03 * Math.sin(t * 2);
  else if (t < tImp) hy = 7.0 - 0.5 * g * (t - tFall) ** 2;
  else hy = 0.24 + 0.08 * Math.exp(-6 * (t - tImp)) * Math.abs(Math.sin((t - tImp) * 14));
  dropHead.position.set(PLX, hy - 0.0, PLZ); dropHead.rotation.z = t > tImp ? 0.06 * Math.exp(-5 * (t - tImp)) * Math.sin((t - tImp) * 20) : 0.02 * Math.sin(t * 2.4);
  testCrane.setHook(t < tFall ? hy + 0.98 : 7.0 + 0.98 + 0.2 * prog(t, tFall, tFall + 0.5));
  ringsP(t, tImp, PLX, 0.3, PLZ + 0.65); puffP(t, tImp, PLX - 0.2, PLZ + 0.3, -1, 0.25); puffP2(t, tImp + 0.03, PLX + 0.2, PLZ + 0.3, 1, 0.25);
  // pizarra: marcas
  marks1.forEach((m, i) => vis(m, t > c[12] - 0.2 ? back(lin(t, W.siete - 0.25 + i * 0.11, W.siete - 0.05 + i * 0.11)) : 0));
  marks2.forEach((m, i) => vis(m, t > c[12] - 0.2 ? back(lin(t, W.costado - 0.05 + i * 0.06, W.costado + 0.15 + i * 0.06)) : 0));
  // la cabeza cortada: sacudón, guía que se dobla, aguja trabada
  const jt = t - W.golpe13;
  model.position.y = MY + (jt > 0 && jt < 1.2 ? 0.07 * Math.exp(-4 * jt) * Math.abs(Math.sin(jt * 18)) : 0);
  model.position.x = MX + (jt > 0 && jt < 1.2 ? 0.03 * Math.exp(-4 * jt) * Math.sin(jt * 31) : 0);
  const bend = prog(t, W.golpe13 + 0.1, W.trababa);
  rails[0].rotation.z = 0.07 * bend; rails[1].rotation.z = 0.05 * bend; rails[0].position.x = -0.1 + 0.03 * bend;
  const pd = t < W.golpe13 ? 0 : 0.28 * (1 - Math.exp(-2.4 * (t - W.golpe13))) * (t < W.trababa ? 1 : 1);
  const pdS = Math.min(pd, 0.26 * prog(t, W.golpe13, W.trababa + 0.1));
  pin.position.set(0.012 * bend, 0.22 - pdS - 0.0, -0.15); pin.rotation.z = 0.22 * bend + (t > W.trababa && t < W.trababa + 0.6 ? 0.04 * Math.sin((t - W.trababa) * 40) : 0);
  vis(xPin, popIn(t, W.trababa + 0.05, c[14] - 0.1));
  jolt.forEach((m, i) => { const u = (t - W.golpe13) / 0.6; m.visible = u > 0 && u < 1; if (m.visible) { m.material.transparent = true; m.material.opacity = 1 - u; m.position.y = MY - 1.0 - 0.15 * u; } });
  // cajón
  const push1 = prog(t, W.empuja - 0.05, W.empuja + 0.15), shove = t > W.fuerte14 - 0.2 && t < c[15] ? Math.exp(-5 * Math.max(0, t - W.fuerte14)) : 0;
  drawer.position.z = BKZ + 0.41 + 0.3 * (1 - push1 * 0.25);
  drawer.rotation.y = 0.14 * push1 + 0.02 * shove * Math.sin(t * 40);
}

function poseChars(t) {
  // ---- capitán ----
  let pc = null;
  if (t >= c[1] - 0.1 && t < c[2]) {                      // en el periscopio
    const turn = prog(t, W.sordo1 - 0.6, W.sordo1 - 0.2);
    pc = { x: PX - 0.45, y: FLOOR, z: PZ + 0.32, face: lerp(1.05, 0.55, turn), squash: breathe(t) * settle(t, W.sordo1, 0.08), crouch: 0.05,
      look: turn < 0.5 ? V(PX, FLOOR + 1.15, PZ) : V(-5.9, 2.6, 2.6),
      handL: V(PX - 0.25, FLOOR + 1.12, PZ), wL: 1 - 0.7 * turn, handR: V(PX + 0.25, FLOOR + 1.12, PZ), wR: 1 - turn * 0.5,
      ...moodAt(t, [[0, 'neutral'], [W.pegaban + 0.1, 'effort'], [W.sordo1 - 0.3, 'angry']]), tilt: -0.08 * win(t, W.nada1 - 0.2, c[2], 0.2) * Math.sin(t * 9) };
  } else if (t >= c[4] - 0.1 && t < CUT_DOCK) {          // guarda el último torpedo
    const pat = t > W.guarda - 0.2 && t < W.lleva;
    pc = { x: -10.5, y: FLOOR, z: -0.95, face: 0.35, squash: breathe(t),
      look: t < W.guarda ? V(-11.3, FLOOR + 0.4, -1.0) : V(-9.6, 2.35, 2.7),
      handR: pat ? V(-10.95, FLOOR + 0.62 + 0.05 * Math.abs(Math.sin(t * 9)), -0.95) : null, wR: pat ? 1 : 0,
      handL: talk(t, -10.5, -0.95, -1), wL: t > W.lleva ? 0.8 : 0,
      ...moodAt(t, [[0, 'neutral'], [W.guarda, 'sly'], [W.lleva, 'happy']]) };
  } else if (t >= c[7] - 0.6 && t < c[8] + 0.5) {        // lo desarma y cambia el informe
    const rep = t > W.cambiaban - 0.45;
    pc = { x: -10.45, y: FLOOR, z: -0.9, face: rep ? 0.25 : 0.55, squash: breathe(t), crouch: rep ? 0 : 0.18,
      look: rep ? V(-10.45, FLOOR + 0.85, -0.45) : V(-11.15, FLOOR + 0.45, -1.0),
      handR: rep ? V(-10.3, FLOOR + 0.78, -0.6) : V(-11.05, FLOOR + 0.55 + 0.02 * Math.sin(t * 14), -0.92), wR: 1,
      handL: rep ? V(-10.64, FLOOR + 0.8, -0.6) : V(-11.2, FLOOR + 0.5, -0.88), wL: 1,
      ...moodAt(t, [[0, 'effort'], [W.cuenta, 'sly'], [W.informes, 'sly']]) };
  } else if (t >= c[9] - 0.05 && t < W.explotan - 0.4) {  // en cubierta, en la isla
    pc = { x: IX - 0.55, y: 0.62, z: 3.4, face: PI + 0.25, squash: breathe(t) * settle(t, W.disparan, 0.08),
      look: t < W.casi9 + 0.3 ? V(IX - 0.4, 1.3, -6) : V(IX + 0.8, 1.9, -1.2), handR: t > W.disparan - 0.3 ? V(IX - 0.25, 1.95, 3.0) : null, wR: t > W.disparan - 0.3 ? back(lin(t, W.disparan - 0.3, W.disparan)) : 0,
      ...moodAt(t, [[0, 'neutral'], [W.probado, 'sly'], [W.disparan, 'surprised']]) };
  } else if (t >= c[16] - 0.4 && t < c[17]) {            // muelle: contento con los torpedos nuevos
    pc = { x: DX + 1.6, y: 0, z: -0.55, face: -0.35, squash: breathe(t) * (1 + 0.04 * Math.abs(Math.sin(t * 6))), y2: 0,
      look: t < W.primeros16 ? V(DX - 1.5, 0.7, 0.5) : V(72.4, 1.55, 2.1), handR: V(DX + 1.95, 1.65 + 0.1 * Math.sin(t * 8), -0.4), wR: back(lin(t, W.primeros16 - 0.3, W.primeros16)),
      handL: talk(t, DX + 1.6, -0.55, -1), wL: 0.6, ...moodAt(t, [[0, 'happy']]) };
    pc.y = hop(t, W.primeros16, 0.1);
  }
  cap.root.visible = !!pc;
  if (pc) { cap.pose(alive({ blink: blinkAt(t, 0.3), ...pc }, t, 0.5)); cap.head.getWorldPosition(T.hc); }
  // herramientas del capitán
  const scOn = t > W.arreglaban - 0.5 && t < W.cambiaban - 0.45;
  screw.visible = scOn; if (scOn) { cap.hand(1, T.a); screw.position.copy(T.a); screw.rotation.set(0, t * 12, PI / 2 + 0.1); }
  const repOn = t > W.cambiaban - 0.45 && t < c[8] + 0.5;
  report.visible = repOn; strike.visible = repOn && t > W.cambiaban - 0.1; newLine.visible = repOn && t > W.informes;
  if (repOn) { report.position.set(-10.47, FLOOR + 0.8, -0.52); report.rotation.set(-0.35, 0.25, 0);
    strike.position.set(-10.6, FLOOR + 0.84, -0.5); strike.rotation.set(-0.35, 0.25, 0); strike.scale.x = Math.max(0.24 * prog(t, W.cambiaban - 0.1, W.cambiaban + 0.35), 0.001);
    newLine.position.set(-10.6, FLOOR + 0.78, -0.5); newLine.rotation.set(-0.35, 0.25, 0); newLine.scale.x = Math.max(0.22 * prog(t, W.informes, W.informes + 0.5), 0.001); }
  // ---- oficial ----
  let po = null;
  if (t >= c[2] - 0.05 && t < c[4]) {
    const bang = t > W.culpan - 0.25 && t < W.capit2 - 0.1, point = t >= W.capit2 - 0.1 && t < c[3] + 0.3, cross = t >= c[3] + 0.3;
    po = { x: OX + 0.1, y: hop(t, W.culpan - 0.1, 0.07), z: -1.3, face: cross ? 0.45 : point ? -0.25 : 0, squash: breathe(t, 1) * settle(t, W.culpan, 0.1),
      look: point ? V(54.25, 1.95, -2.3) : cross ? (t > 14.2 ? V(56.7, 1.5, 2.4) : V(BX0, BY0, BZ0)) : V(56, 1.55, 4),
      handR: bang ? V(OX + 0.35, 0.9 + 0.25 * Math.abs(Math.sin((t - W.culpan) * 8)) * (t < W.culpan ? 1 : Math.exp(-3 * (t - W.culpan))), -0.55) : point ? V(OX - 0.55, 1.55, -1.75) : cross ? V(OX + 0.05, 1.0, -1.05) : null,
      wR: bang || point || cross ? 1 : 0, handL: cross ? V(OX + 0.18, 0.98, -1.05) : talk(t, OX + 0.1, -1.3, -1), wL: cross ? 1 : 0.7,
      ...moodAt(t, [[0, 'angry'], [c[3] + 0.3, 'sly']]) };
  } else if (t >= c[15] - 0.1 && t < c[17]) {
    const drop = t > W.explotaba - 0.25;
    po = { x: 57.0, y: 0, z: -1.45, face: drop ? 0.25 : 0.55, squash: breathe(t, 1), look: !drop ? V(BX0 + 0.05, BY0, BZ0) : V(57.2, 1.55, 1.5),
      handR: drop ? V(57.3, 1.0, -1.05) : V(57.25, 1.25, -1.05), wR: 1, handL: V(56.85, 0.85, -1.15), wL: 0.5,
      lean: drop ? 0.08 : 0, ...moodAt(t, [[0, 'neutral'], [W.perfecto15, 'surprised'], [W.explotaba, 'worried']]) };
  }
  ofi.root.visible = !!po;
  if (po) { ofi.pose(alive({ blink: blinkAt(t, 1.1), ...po }, t, 2.2)); ofi.head.getWorldPosition(T.ho); }
  if (pencil.visible) { const tD = W.explotaba - 0.2; if (t < tD) { ofi.hand(1, T.a); pencil.position.copy(T.a).add(T.b.set(0.02, 0.05, 0.03)); pencil.rotation.set(0.3, 0, -0.5); }
    else { const u = t - tD; pencil.position.set(57.32 + 0.1 * u, Math.max(0.02, 1.0 - 4.9 * u * u), -1.0); pencil.rotation.set(0.3 + 4 * u, 0, -0.5 - 3 * Math.min(u, 0.45)); } }
  // ---- expertos ----
  const exOn = t >= CUT_DOCK - 0.1 && t < c[6];
  ex1.root.visible = exOn; ex2.root.visible = exOn;
  if (exOn) {
    const shrug = win(t, W.nadaR - 0.25, c[6] + 0.5, 0.2);
    [[ex1, 62.35, 0], [ex2, 63.65, 1]].forEach(([ex, x, i]) => {
      const work = V(x + (i ? -0.25 : 0.25), 0.95 + 0.04 * Math.sin(t * 9 + i), -0.4);
      const p = { x, y: hop(t, W.nadaR - 0.2 + i * 0.05, 0.05), z: -1.4, face: i ? -0.2 : 0.2, squash: breathe(t, i), look: shrug > 0.5 ? V(63, 1.55, 3) : V(63 + (i ? -0.1 : 0.1), 0.9, -0.4),
        handR: shrug > 0.05 ? V(x + 0.42, 1.2 + 0.1 * shrug, -1.15) : work, wR: shrug > 0.05 ? shrug : 1,
        handL: shrug > 0.05 ? V(x - 0.42, 1.2 + 0.1 * shrug, -1.15) : work.clone().add(V(-0.15, 0, 0)), wL: shrug > 0.05 ? shrug : 1,
        tilt: 0.15 * shrug * (i ? -1 : 1), ...moodAt(t, [[0, 'neutral'], [W.desarman, 'neutral'], [W.nadaR - 0.2, 'worried']]) };
      ex.pose(alive({ blink: blinkAt(t, 0.7 + i), ...p }, t, 1.3 + i)); ex.head.getWorldPosition(i ? T.he2 : T.he1);
    });
  }
  qEx.forEach((m, i) => k.glyphAt(m, i ? T.he2 : T.he1, i ? 0.38 : -0.38, 0.2, exOn ? popIn(t, W.nadaR - 0.1 + i * 0.12, c[6]) : 0, 0.12 * Math.sin(t * 6 + i)));
  // ---- marinero de pruebas (tes) y el otro (mar) ----
  let pt = null, pm = null;
  if (t >= c[9] - 0.05 && t < W.explotan - 0.4) {
    pt = { x: IX + 0.55, y: 0.62, z: 3.4, face: PI - 0.25, squash: breathe(t, 2), look: t < W.disparan ? V(IX + 0.3, 1.3, -6) : V(IX + 0.8, 1.9, -1.2),
      handL: talk(t, IX + 0.55, 3.4, -1), wL: 0.6, ...moodAt(t, [[0, 'neutral'], [W.disparan, 'surprised']]) };
  } else if (t >= W.explotan - 0.4 && t < c[11]) {
    launch.getWorldPosition(T.c);
    const lift = t > W.recuperan - 0.1;
    pt = { x: T.c.x - 0.75, y: 0.34, z: T.c.z - 0.2, face: 0.35, squash: breathe(t, 2) * (lift ? 1 - 0.05 * Math.abs(Math.sin(t * 8)) : 1), crouch: lift ? 0.2 : 0,
      look: V(T.c.x - 0.3, 1.0, T.c.z + 3.5), handR: lift ? V(T.c.x - 0.4, 0.8, T.c.z + 0.15) : null, wR: lift ? 1 : 0, ...moodAt(t, [[0, 'surprised'], [W.recuperan, 'effort']]) };
    pm = { x: T.c.x + 0.75, y: 0.34, z: T.c.z - 0.2, face: -0.35, squash: breathe(t, 3), crouch: lift ? 0.2 : 0, look: V(T.c.x + 0.3, 1.0, T.c.z + 3.5),
      handL: lift ? V(T.c.x + 0.4, 0.8, T.c.z + 0.15) : null, wL: lift ? 1 : 0, ...moodAt(t, [[0, 'surprised'], [W.recuperan, 'effort']]) };
  } else if (t >= c[11] && t < c[13] - 0.6) {             // maneja la grúa
    pt = { x: 134.75, y: 0.1, z: -3.3, face: 0.2, squash: breathe(t, 2), look: t < W.arena ? V(134, 6, -4) : V(PLX, 0.6, PLZ),
      handR: V(134.4, 1.0 + (t > W.arena - 0.2 && t < W.arena + 0.2 ? -0.12 : 0), -3.75), wR: 1, ...moodAt(t, [[0, 'neutral'], [W.veinti, 'surprised'], [c[12], 'neutral']]) };
  } else if (t >= c[13] - 0.6 && t < c[14] - 0.25) {     // junto a la cabeza cortada
    pt = { x: 146.6, y: 0.1, z: -2.5, face: -0.45, squash: breathe(t, 2), look: t < W.aguja ? V(MX, MY, MZ) : V(145.4, 1.6, 1.6),
      handR: null, wR: 0, handL: V(146.1, 1.45 + 0.04 * Math.sin(t * 6), -2.7), wL: 1, ...moodAt(t, [[0, 'neutral'], [W.trababa, 'worried']]) };
  } else if (t >= c[14] - 0.25 && t < c[15]) {            // el cajón
    const p1 = prog(t, W.empuja - 0.1, W.empuja + 0.15), shove = t > W.fuerte14 - 0.2 ? prog(t, W.fuerte14 - 0.2, W.fuerte14) : 0;
    const hz = BKZ + 0.41 + 0.3 * (1 - p1 * 0.25) + 0.08;
    pt = { x: BKX - 0.72, y: 0.1, z: BKZ + 0.95, face: 0.35, squash: breathe(t, 2) * (1 - 0.06 * shove * Math.abs(Math.sin(t * 20))), lean: 0.12 * p1 + 0.15 * shove, crouch: 0.25,
      look: t < W.fuerte14 - 0.2 ? V(BKX - 0.2, 0.7, hz + 0.9) : V(BKX - 0.15, 1.55, 1.5),
      handR: V(BKX - 0.03, 0.6 + 0.01 * Math.sin(t * 30) * shove, hz + 0.02), wR: 1, handL: V(BKX - 0.18, 0.62, hz + 0.02), wL: shove,
      ...moodAt(t, [[0, 'neutral'], [W.empuja, 'effort'], [W.menos14, 'worried']]) };
  }
  tes.root.visible = !!pt; mar.root.visible = !!pm;
  if (pt) { tes.pose(alive({ blink: blinkAt(t, 0.9), ...pt }, t, 3.1)); tes.head.getWorldPosition(T.ht); }
  if (pm) { mar.pose(alive({ blink: blinkAt(t, 1.6), ...pm }, t, 4.1)); mar.head.getWorldPosition(T.hm); }
  k.glyphAt(bangOfi, T.ho, 0.4, 0.15, po && t < c[3] ? popIn(t, W.culpan, c[3] - 0.1) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(qOfi, T.ho, 0.4, 0.15, po && t < c[4] ? popIn(t, c[3] + 3.4, c[4] - 0.05) : 0, 0.1 * Math.sin(t * 6));
  k.glyphAt(bangTes, T.ht, 0.38, 0.15, pt && t > c[14] ? popIn(t, W.fuerte14, c[15] - 0.1) : 0, 0.1 * Math.sin(t * 8));
  const sw = t > W.explotaba - 0.1 && t < c[16]; sweat.visible = sw && !!po; if (sweat.visible) { const u = (t * 1.4) % 1; sweat.position.set(T.ho.x + 0.28, T.ho.y + 0.12 - 0.3 * u, T.ho.z + 0.2); }
}

// ---------------- cámara ----------------
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const DYN = [];                                       // tomas que siguen a algo que se mueve
const dyn = (s, f) => { DYN.push([s, f]); return s; };
const chase = (o) => (s, t) => { const tt = Math.min(Math.max(t, o.from), o.hit); const z = HZ + NOSE + 6 * (o.hit - tt);
  s.pos[0] = o.x + 0.35; s.pos[1] = TY + 1.05; s.pos[2] = z + 3.6; s.look[0] = o.x; s.look[1] = TY + 0.25; s.look[2] = z - 4.0; };
const shots = [
  dyn(S(0, [6.85, 5.25, 7.35], [6.5, 4.45, -0.25]), chase(OT[0])),
  S(1.32, [8.5, 4.55, 0.5], [6.6, 4.0, -3.8]),
  S(2.05, [10.7, 4.15, 1.1], [9.0, 4.1, -4.0]),
  S(2.9, [8.0, 4.4, 14.0], [8.0, 3.7, -4.0]),
  S(3.75, [8.0, 4.35, 13.6], [8.0, 3.65, -4.0]),
  S(4.6, [4.9, 4.35, 0.4], [3.6, 4.1, -4.0], { glide: true }),
  S(5.45, [4.8, 4.32, 0.25], [3.6, 4.1, -4.0]),
  S(6.15, [-5.9, 2.5, 2.6], [-8.1, 2.15, -1.3], { glide: true }),
  S(6.95, [-7.55, 2.75, 0.55], [-8.25, 2.62, -1.25]),
  S(c[2], [OX, 1.5, 3.3], [OX, 1.25, -0.9], { cut: true }),
  S(9.15, [OX, 1.65, 1.3], [OX + 0.1, 1.5, -1.3]),
  S(9.95, [55.05, 1.75, 5.9], [55.05, 1.55, -1.6]),
  S(10.7, [54.4, 1.9, 0.6], [54.25, 1.9, -2.35]),
  S(11.55, [BX0, 1.85, 2.4], [BX0, 1.85, -2.35], { glide: true }),
  S(12.65, [BX0 + 0.35, 1.75, 0.2], [BX0 + 0.35, 1.72, -2.35]),
  S(13.5, [BX0 + 0.07, 2.2, -0.4], [BX0 + 0.07, 2.2, -2.35]),
  S(14.3, [56.7, 1.5, 2.4], [56.4, 1.35, -1.2]),
  S(c[4], [-9.6, 2.3, 2.7], [-11.3, 1.85, -1.3], { cut: true }),
  S(16.3, [-10.6, 2.2, 2.1], [-10.65, 2.05, -1.0]),
  S(17.2, [-10.2, 2.2, 2.0], [-11.0, 1.9, -1.2]),
  S(18.0, [-6.5, 3.2, 10.5], [-8.0, 2.5, -1.5], { glide: true }),
  S(CUT_DOCK, [DX + 2.3, 2.7, 6.2], [DX + 0.3, 1.95, -2.6], { cut: true }),
  S(19.25, [DX + 2.2, 2.6, 5.9], [DX + 0.3, 1.9, -2.6]),
  S(19.95, [GX, 1.85, 3.4], [GX, 1.15, -0.6], { glide: true }),
  S(20.55, [GX, 1.55, 3.8], [GX, 1.4, -1.25]),
  dyn(S(c[6], [NX + 0.3, 3.4, 11.5], [NX, 2.9, 5.5], { cut: true }), (s, t) => { const z = 9.0 - 4.0 * (Math.min(t, 22.7) - c[6]); s.pos[2] = z + 2.6; s.look[2] = z - 3.0; }),
  S(22.75, [NX + 0.7, 3.1, 7.0], [NX + 0.1, 2.8, NZ]),
  S(23.6, [NX - 0.2, 3.3, 9.6], [NX - 0.4, 3.1, NZ]),
  S(24.75, [-24.25, 3.1, 5.4], [-24.45, 3.1, NZ]),
  S(25.75, [-23.7, 2.95, 6.4], [-23.6, 2.8, NZ]),
  S(26.5, [-23.7, 2.95, 6.6], [-23.6, 2.8, NZ]),
  S(27.3, [-9.6, 2.3, 2.7], [-11.3, 1.85, -1.3], { glide: true }),
  S(28.25, [-10.75, 2.15, 1.6], [-10.85, 1.85, -1.0]),
  S(29.4, [-10.35, 2.3, 1.45], [-10.45, 2.25, -0.6]),
  S(30.3, [-10.3, 2.35, 1.9], [-10.45, 2.2, -0.6]),
  dyn(S(c[8], [5.15, 5.25, 4.6], [4.8, 4.45, -3.0], { cut: true }), chase(OT[3])),
  S(32.1, [5.5, 4.2, 6.0], [5.0, 1.4, -3.0]),
  S(c[9], [123.6, 2.8, 9.8], [120.9, 1.4, 0.0], { cut: true }),
  S(33.95, [IX, 1.8, -1.3], [IX, 1.45, 3.3]),
  S(35.25, [121.5, 4.3, 9.5], [121.5, 0.0, -1.5]),
  S(36.35, [121.5, 4.2, 9.2], [121.5, 0.0, -2.0]),
  S(37.2, [124.0, 2.3, 0.6], [121.5, 0.6, -6.5], { glide: true }),
  S(37.95, [121.5, 2.4, 3.0], [121.5, 1.5, -7.0]),
  S(39.2, [122.0, 0.95, -3.4], [121.55, 0.5, -6.6]),
  S(40.15, [120.0, 2.0, -0.4], [IX - 1.5, 1.0, -5.6]),
  S(41.5, [120.05, 2.02, -0.3], [IX - 1.5, 1.0, -5.6]),
  S(42.35, [135.9, 4.2, 11.5], [135.8, 4.0, -4.2], { glide: true }),
  dyn(S(42.95, [139.2, 4.5, 0.4], [PLX, 4.0, PLZ]), (s, t) => { const hy = Math.max(dropHead.position.y, 0.6); s.pos[1] = hy + 0.6; s.look[1] = hy; }),
  S(43.95, [138.4, 0.8, -1.6], [PLX, 0.4, PLZ]),
  S(44.45, [135.9, 4.2, 11.5], [135.8, 4.0, -4.2]),
  S(c[12] - 0.01, [TBX - 0.4, 1.8, 2.4], [TBX, 1.65, TBZ]),
  S(46.6, [TBX, 1.95, 0.4], [TBX, 1.9, TBZ]),
  S(47.55, [TBX, 1.45, 0.3], [TBX, 1.42, TBZ]),
  S(48.35, [TBX + 0.5, 1.75, 1.9], [TBX + 0.1, 1.6, TBZ]),
  S(49.25, [MX, 1.75, 1.6], [MX, 1.55, MZ], { glide: true }),
  S(50.45, [MX, 1.55, -0.6], [MX, 1.5, MZ]),
  S(51.8, [MX + 0.05, 1.65, -1.0], [MX, 1.55, MZ]),
  S(53.15, [MX + 0.05, 1.35, -1.2], [MX, 1.25, MZ]),
  S(54.0, [MX + 0.1, 1.4, -1.3], [MX, 1.3, MZ]),
  S(54.75, [BKX - 0.25, 1.45, 1.9], [BKX - 0.25, 1.0, BKZ], { glide: true }),
  S(55.9, [BKX - 0.25, 1.35, 2.2], [BKX - 0.3, 0.95, BKZ + 0.4]),
  S(57.0, [BKX - 0.15, 1.55, 1.5], [BKX - 0.6, 1.4, BKZ + 0.95]),
  S(57.95, [BKX - 0.3, 1.15, 1.8], [BKX - 0.35, 0.8, BKZ + 0.5]),
  S(c[15], [57.8, 1.6, 4.0], [57.8, 1.5, -2.0], { cut: true }),
  S(59.95, [56.9, 1.55, 1.5], [56.95, 1.35, -1.45]),
  S(60.85, [56.95, 1.55, 1.9], [57.0, 1.35, -1.45]),
  S(61.6, [68.45, 2.1, 8.4], [68.45, 1.0, -0.5], { glide: true }),
  S(62.75, [68.6, 0.95, 2.0], [68.6, 0.6, 0.3]),
  S(63.9, [72.4, 1.55, 2.1], [DX + 1.6, 1.35, -0.5]),
  dyn(S(c[17], [6.85, 5.25, 4.6], [6.5, 4.45, -3.0], { cut: true }), chase(OT[4])),
  S(66.4, [7.6, 4.6, 7.5], [6.5, 4.4, -4.0]),
];
k.shots(shots);

// ---------------- carteles (3 grandes, ninguno antes de 2,5 s) ----------------
const multi = (o, size = 80) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: '15 TORPEDOS', big: true, off: [540, 360], from: 2.6, to: 4.55 }), 92);
multi(tag({ text: '7 DE 10\nFALLAN', big: true, off: [540, 330], from: W.fallan - 0.1, to: c[13] - 0.35 }), 88);
multi(tag({ text: 'SEPTIEMBRE\n1943', big: true, off: [540, 330], from: W.septiembre - 0.1, to: c[17] - 0.15 }), 88);
tag({ text: 'Capitán', at: () => T.hc, off: [170, -230], from: 4.85, to: 5.9 });
tag({ text: 'Expertos', at: () => T.he1, off: [-60, -260], from: W.desarman - 0.3, to: W.nadaR - 0.3 });
tag({ text: 'Aguja', at: () => pin.getWorldPosition(T.a), off: [-230, -120], from: W.aguja - 0.35, to: W.detonador - 0.25 });
tag({ text: 'Detonador', at: () => det.getWorldPosition(T.b), off: [-240, 150], from: W.detonador - 0.2, to: c[14] - 0.3 });

// ---------------- sonidos ----------------
sfx(0.0, 'hiss', 0.35);
sfx(OT[0].hit, 'clang', 0.55); sfx(OT[0].hit + 0.02, 'thud', 0.6); sfx(OT[1].hit, 'clang', 0.45); sfx(OT[1].hit + 0.02, 'thud', 0.5);
sfx(W.dos0, 'boom', 0.45); sfx(W.explo0 + 0.05, 'boom', 0.4);
sfx(OT[2].hit, 'thud', 0.7); sfx(OT[2].hit, 'clang', 0.4);
sfx(W.culpan, 'thud', 0.7);
sfx(W.frente3, 'tap', 0.5); sfx(W.guarda, 'tap', 0.45); sfx(W.guarda + 0.25, 'tap', 0.4);
sfx(CUT_DOCK + 0.1, 'clang', 0.3); sfx(W.desarman, 'clang', 0.35);
sfx(c[6] + 0.05, 'hiss', 0.4); sfx(W.falla6 + 0.1, 'splash', 0.35);
sfx(W.arreglaban, 'drill', 0.3);
sfx(OT[3].hit, 'thud', 0.7); sfx(OT[3].hit, 'clang', 0.4);
sfx(W.disparan, 'splash', 0.5); sfx(W.disparan + 0.5, 'splash', 0.4);
sfx(IT[0].hit, 'boom', 0.6); sfx(IT[1].hit, 'boom', 0.55); sfx(IT[2].hit, 'clang', 0.55); sfx(IT[2].hit + 0.02, 'thud', 0.6);
sfx(W.veinti - 0.05, 'thud', 0.8); sfx(W.veinti, 'clang', 0.4);
sfx(c[12], 'riser_to', 0.8); sfx(c[12] + 0.02, 'boom', 0.35);
sfx(W.golpe13, 'thud', 0.7); sfx(W.trababa + 0.05, 'clang', 0.35);
sfx(W.empuja + 0.1, 'thud', 0.55); sfx(W.fuerte14, 'thud', 0.7);
sfx(W.explotaba - 0.05, 'tap', 0.5);
sfx(W.septiembre, 'clang', 0.3);
sfx(OT[4].hit - 0.02, 'riser_to', 0.6); sfx(OT[4].hit, 'boom', 0.75);

k.follow(t => cap.root.visible ? T.hc : V(0, 2, 0));
k.run(t => {
  poseOcean(t); poseBase(t); poseIsla(t); poseChars(t);
  for (const [s, f] of DYN) f(s, t);
});
