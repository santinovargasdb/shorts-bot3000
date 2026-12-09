// Episodio: Cher Ami y el "Batallón Perdido" (Argonne, octubre de 1918). Canal Historia, lote 4, variante "compartir".
// Decorados uno al lado del otro en x: TRINCHERA (0: el bosque de Argonne, explosiones de tierra y humo, sin fogonazos),
// ARTILLERÍA (40: los cañones PROPIOS que disparan), VUELO (80: bosque, el enemigo en los arbustos y la paloma en el
// aire), RUTA (120: la paloma a la par de un auto; el fondo corre como una cinta), PALOMAR (160: el cuartel) y MUSEO
// (200: la vitrina, la Cruz de Guerra, la discusión macho/hembra y el ADN).
// Bandos: soldados propios de VERDE OLIVA con casco plato; el enemigo de GRIS con casco de faldón.
// La paloma nunca sangra: la pata va vendada y el pecho con una venda blanca.
// La narración tiene 1,5 s de silencio agregados al final (cola para el cartel de "compartir"): timing.voz_fin.
//
// Tomas (≈1,5-2,5 s cada una; [+] = lo que suma el eslabón a la escena):
//  0,0  TR  soldado con la paloma en las manos, le ata el papelito; explosiones de tierra atrás; cartel grande
//  ~1,5 TR  zoom a la pata: el papel enrollado en el tubito
//  ~3,0 TR  plano medio: más soldados agachados, cae tierra
//  ~4,0 TR  plano alto: la fila de cascos a lo largo de la trinchera [+ los 500]
//  5,0  AR  corte: cañones propios disparando (humo, sin fogonazo) [+ el bombardeo es propio]
//  ~6,2 AR  zoom al caño que retrocede
//  ~7,0 TR  corte: la tierra salta al lado de la trinchera, los soldados se cubren y miran atrás
//  8,6  TR  primer plano del sargento: "¿Nuestra vida depende de una paloma?" (burla)
//  ~10,4 TR contraplano: la paloma ladea la cabeza, "?"
//  12,0 TR  plano alto: cascos grises en los arbustos de enfrente [+ rodeados]
//  ~14  TR  la canasta con palomas; una sale volando [+ piden ayuda]
//  15,9 TR  otra sale; la canasta se vacía [+ los mensajes no llegan]
//  ~18  TR  explosión más cerca, los soldados se agachan [+ los cañones no paran]
//  19,8 TR  el comandante escribe en la libreta
//  ~21  TR  primer plano de la hoja: el texto real en inglés [+ el mensaje]
//  ~23,5 TR cara del comandante, preocupado
//  25,3 TR  la canasta vacía; el papel pasa a la paloma [+ la última]
//  ~26,6 TR zoom al tubito en la pata
//  28,0 TR  la sueltan: sube fuera de la trinchera
//  ~29,4 VU corte: enemigos grises en los arbustos miran arriba y apuntan [+ el enemigo]
//  ~31  VU  disparan (humito)
//  31,8 VU  "Y cae": plumas, da vueltas y cae [impacto]
//  33,0 VU  primer plano: aletea fuerte y vuelve a subir [+ levanta vuelo]
//  34,4 RU  corte: la paloma a la par de un auto; pasa el poste "40 km" [+ distancia]
//  ~36  RU  reloj "25 MIN" en un poste [+ tiempo]
//  ~37  RU  el conductor asombrado, "!" [analogía: como un auto]
//  38,8 PA  corte: aterriza en el palomar, pata vendada y venda en el pecho [+ las heridas]
//  ~41  PA  primer plano de la paloma herida
//  ~42,5 PA el soldado del palomar levanta el mensaje "!"
//  43,6 PA  plano general: otras palomas entran al palomar [porqué: vuelve a casa]
//  ~45,7 PA zoom al cartel "CUARTEL"
//  47,8 TR  corte: dejan de caer bombas, los soldados se levantan
//  ~50  MU  corte: un historiador con lupa sobre un papel, "?"
//  52,6 TR  corte: la columna de soldados sale caminando; cartel ARGONNE, FRANCIA 1918 [anclaje]
//  ~54,5 TR cartel 194
//  56,1 MU  corte: la vitrina, aparece la Cruz de Guerra
//  ~57,8 MU zoom a la paloma disecada
//  59,9 MU  dos visitantes discuten con carteles HEMBRA / MACHO
//  ~62,6 MU la científica con el tubo de ensayo y la hélice de ADN [+ la prueba]
//  65,3 MU  la placa cambia a MACHO
//  ~66,4 MU primer plano de la paloma con la medalla y el tubito en la pata (vuelve al cuadro 0)
//  68,4 MU  cartel "Mandáselo a alguien que nunca se rinde"
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('cherami', { sky: [[0, '#8fb0cc'], [0.6, '#cfd6cf'], [1, '#efe2c4']] });
const { scene, c, at, END, sfx, tag, BIG, timing } = k;
const VOZ = timing.voz_fin || END;
const TX = 0, AX = 40, FX = 80, RX = 120, PX = 160, MX = 200;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const smooth = u => u * u * (3 - 2 * u);
const OLIVE = 0x6f7d3c, OLIVE_H = 0x55602c, GREY = 0x8d98a3, GREY_H = 0x5f6a74;

// ---------- tiempos ----------
const T = {
  pata: at('pata', 0), pal0: at('paloma', 0), quin: at('quinientos', 0),
  bombas: at('bombas', c[1]), eran: at('eran', c[1]), propio: at('propio', c[1]),
  sarg: at('sargento', c[2]), nuestra: at('nuestra', c[2]), pal2: at('paloma', c[2]),
  rode: at('rodeados', c[3]), pedian: at('pedian', c[3]),
  msj: at('mensajes', c[4]), lleg: at('llegan', c[4]), cano: at('canones', c[4]), paran: at('paran', c[4]),
  escr: at('escribe', c[5]), art: at('artilleria', c[5]), amor: at('amor', c[5]), paren: at('paren', c[5]),
  atan: at('atan', c[6]), ult: at('ultima', c[6]),
  suelt: at('sueltan', c[7]), enem: at('enemigo', c[7]), subir: at('subir', c[7]), disp: at('dispara', c[7]),
  y8: at('y', c[8]), cae: at('cae', c[8]),
  vuel: at('vuelve', c[9]), vuelo: at('vuelo', c[9]),
  cuar: at('cuarenta', c[10]), veint: at('veinticinco', c[10]), rap: at('rapido', c[10]), auto: at('auto', c[10]),
  lleg2: at('llega', c[11]), pecho: at('pecho', c[11]), trae: at('trae', c[11]),
  casa: at('casa', c[12]), cuartel: at('cuartel', c[12]),
  ofi: at('oficial', c[13]), freno: at('freno', c[13]), aunque: at('aunque', c[13]), dudan: at('dudan', c[13]),
  sal: at('salieron', c[14]), ciento: at('ciento', c[14]),
  cruz: at('cruz', c[15]), dise: at('disecada', c[15]),
  macho: at('macho', c[16]), hembra: at('hembra', c[16]), hasta: at('hasta', c[16]), adn: at('adn', c[16]),
  macho2: at('macho', c[17]), heroina: at('heroina', c[17]),
};
const RELEASE = T.suelt + 0.15;                 // la paloma sale de las manos
const HIT = T.cae - 0.12;                       // le pegan
const REC = T.vuel - 0.05;                      // vuelve a levantar vuelo
const STOP = T.freno + 0.1;                     // deja de caer el bombardeo
const inTR = t => t < c[1] || (t >= T.eran - 0.25 && t < T.enem - 0.1) || (t >= c[13] && t < T.aunque - 0.1) || (t >= c[14] && t < c[15]);
const XH = FX - 0.6 + (HIT - (T.enem - 0.1));            // dónde le pegan

// ---------- piezas ----------
const YUP = V(0, 1, 0), va = V(0, 0, 0);
function rodBetween(m, a, b) { va.copy(b).sub(a); const d = va.length() || 1e-4; m.position.copy(a).addScaledVector(va, 0.5); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(YUP, va.multiplyScalar(1 / d)); }
function cvTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
/** Panel con texto en canvas que se puede redibujar (placas, carteles de la escena). */
function textPanel(w, h, px = 512) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w); const g = cv.getContext('2d');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
  m.userData.draw = f => { g.clearRect(0, 0, cv.width, cv.height); f(g, cv.width, cv.height); t.needsUpdate = true; };
  return m;
}
/** Casco plato (propios) o casco de faldón (enemigo). */
function helmet(tn, enemy = false) {
  const g = new THREE.Group(); tn.head.add(g);
  if (!enemy) {
    const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.31, 24, 12, 0, 2 * PI, 0, PI / 2), flat(OLIVE_H)), 0.016); dome.scale.y = 0.62; dome.position.y = 0.12; g.add(dome);
    const brim = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.025, 28), flat(OLIVE_H)), 0.012); brim.position.y = 0.12; g.add(brim);
    g.rotation.x = -0.1;
  } else {
    const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 12, 0, 2 * PI, 0, PI / 2), flat(GREY_H)), 0.016); dome.scale.y = 0.78; dome.position.y = 0.1; g.add(dome);
    const skirt = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.39, 0.13, 28, 1, true), flat(GREY_H, { side: THREE.DoubleSide })), 0.012); skirt.position.y = 0.05; g.add(skirt);
    g.rotation.x = -0.12;
  }
  return g;
}
const soldier = (o = {}) => { const t = makeToon({ shirt: OLIVE, hair: 0x3a2a1e, detail: ['belt', 'buttons'], trim: 0x4a5426, ...o }); scene.add(t.root); helmet(t); return t; };
const enemyT = () => { const t = makeToon({ shirt: GREY, hair: 0x6b4a2a, detail: ['belt', 'buttons'], trim: 0x4f5860 }); scene.add(t.root); helmet(t, true); return t; };
const hide = (...l) => l.forEach(t => { t.root.visible = false; });
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk * 0.37), squash: breathe(t, kk), ...p }, t, kk)); };

/** La paloma: cuerpo gris azulado, cuello verde, ojos grandes con anillo naranja, alas que aletean, patas rojas.
 *  Origen en los pies; mira hacia +x. */
function makePigeon(s = 1, { capsule = false } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const g = new THREE.Group(); g.scale.setScalar(s); root.add(g);
  const BODY = 0x9aa6bd, DARK = 0x4e5872;
  const body = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 22, 16), flat(BODY)), 0.012); body.scale.set(1.35, 1, 1); body.position.y = 0.3; g.add(body);
  const chest = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), flat(0xaab4c9)), 0.01); chest.position.set(0.12, 0.32, 0); g.add(chest);
  const neck = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), flat(0x4f8f7a)), 0.01); neck.scale.set(1, 1.25, 1); neck.position.set(0.17, 0.43, 0); g.add(neck);
  const neck2 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), flat(0x8a5a9a)); neck2.scale.set(0.9, 0.9, 1.15); neck2.position.set(0.2, 0.4, 0); g.add(neck2);
  const head = new THREE.Group(); head.position.set(0.22, 0.56, 0); g.add(head);
  head.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), flat(0x8f9ab2)), 0.01));
  const beak = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.085, 10), flat(0x4a3f45)), 0.006); beak.rotation.z = -PI / 2; beak.position.set(0.12, -0.015, 0); head.add(beak);
  const cere = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), flat(0xf2efe8)); cere.scale.set(1.2, 0.7, 1); cere.position.set(0.085, 0.012, 0); head.add(cere);
  const eyes = [];
  for (const sd of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(0.03, 0.025, sd * 0.088); if (sd < 0) e.rotation.y = PI; head.add(e);
    const ring = new THREE.Mesh(new THREE.CircleGeometry(0.036, 20), basic(0xe8803a)); e.add(ring);
    const wh = new THREE.Mesh(new THREE.CircleGeometry(0.028, 20), basic(0xffffff)); wh.position.z = 0.002; e.add(wh);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.016, 16), INK); pu.position.set(0.004, 0, 0.004); e.add(pu);
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.006, 10), basic(0xffffff)); hl.position.set(0.01, 0.008, 0.006); e.add(hl);
    eyes.push(e);
  }
  const wings = [-1, 1].map(sd => {
    const pv = new THREE.Group(); pv.position.set(0.03, 0.42, sd * 0.15); g.add(pv);
    const w = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), flat(0x8c98b0)), 0.01); w.scale.set(1.3, 0.6, 0.22); w.position.set(-0.07, -0.08, 0); pv.add(w);
    for (const bx of [-0.06, 0.02]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.012), basic(0x4a5470)); bar.position.set(bx - 0.03, -0.1, sd * 0.04); bar.rotation.z = 0.55; pv.add(bar); }
    const tip = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), flat(DARK)), 0.008); tip.scale.set(1.4, 0.55, 0.22); tip.position.set(-0.25, -0.1, 0); pv.add(tip);
    pv.userData.sd = sd; return pv;
  });
  const tail = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.15), flat(0x7d89a2)), 0.008); tail.position.set(-0.3, 0.27, 0); tail.rotation.z = 0.18; g.add(tail);
  const tailBand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.152), basic(0x2b2f3a)); tailBand.position.set(-0.38, 0.255, 0); tailBand.rotation.z = 0.18; g.add(tailBand);
  const legs = [-1, 1].map(sd => {
    const lg = new THREE.Group(); lg.position.set(0.03, 0.17, sd * 0.065); g.add(lg);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.17, 8), flat(0xd9534a)); shin.position.y = -0.085; lg.add(shin);
    const foot = new THREE.Group(); foot.position.y = -0.17; lg.add(foot);
    for (const a of [-0.5, 0, 0.5]) { const toe = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.014), flat(0xd9534a)); toe.position.set(0.03 * Math.cos(a), 0, 0.03 * Math.sin(a)); toe.rotation.y = -a; foot.add(toe); }
    lg.userData = { shin, foot }; return lg;
  });
  // tubito del mensaje en la pata que da a cámara (+z), venda en el muñón y en el pecho
  const cap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.08, 14), flat(0xc9ced6)), 0.008); cap.position.set(0, -0.05, 0.02); legs[1].add(cap); cap.visible = capsule;
  const bandLeg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.07, 12), flat(0xfaf8f0)), 0.008); bandLeg.position.set(0, -0.03, 0); legs[1].add(bandLeg); bandLeg.visible = false;
  const bandChest = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 24), flat(0xfaf8f0)); bandChest.rotation.y = PI / 2; bandChest.rotation.x = 0.25; bandChest.position.set(0.1, 0.31, 0); g.add(bandChest); bandChest.visible = false;
  const api = {
    root, g, head, wings, legs, cap, bandLeg, bandChest, eyes,
    /** x,y,z, yaw (giro), pitch (nariz arriba), roll, flap 0..1 (cuánto aletea), phase, tuck (patas recogidas), headTilt */
    set({ x = 0, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0, flap = 0, phase = 0, fold = 0.05, tuck = 0, headTilt = 0, headTurn = 0, wounded = false, sc = 1 } = {}) {
      root.position.set(x, y, z); root.rotation.set(roll, yaw, pitch, 'YXZ'); root.scale.setScalar(sc);
      const a = flap > 0 ? lerp(fold, 1.2 + 0.85 * Math.sin(phase), flap) : fold;
      wings.forEach(w => { w.rotation.x = -w.userData.sd * a; });
      head.rotation.set(0, headTurn, headTilt);
      legs.forEach(l => { l.rotation.z = 1.25 * tuck; });
      bandLeg.visible = wounded; bandChest.visible = wounded;
      legs[1].userData.shin.visible = !wounded; legs[1].userData.foot.visible = !wounded;
    },
  };
  return api;
}

// ---------- vida de fondo comunes ----------
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.3));
const qMark = k.glyph('?', '#ffd23a', 0.45), qMark2 = k.glyph('?', '#ffd23a', 0.42), bang = k.glyph('!', '#ffd23a', 0.5), bang2 = k.glyph('!', '#ffd23a', 0.45);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const speed = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });
const feathers = Array.from({ length: 9 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(i % 2 ? 0xc9d0dd : 0x9aa6bd)), 0.008); m.scale.set(1.6, 0.35, 0.9); m.visible = false; scene.add(m); return m; });
const dustR = k.puffs(4), dustL = k.puffs(4);

// =====================================================================================
// TRINCHERA (x = 0)
// =====================================================================================
const EARTH = 0x7a5a3a, EARTH_D = 0x5e4430;
surface(scene, tex.planks({ base: '#8a6a44', line: '#5e4430', n: 4, seed: 3 }, 20, 6), 30, 3, TX, 0.004, 0.6, true);         // tablones del piso
surface(scene, tex.cobble({ base: '#8a6644', line: '#6b4c30', rows: 6, cols: 6, seed: 2 }, 16, 2), 30, 2.0, TX, 1.0, -1.25);   // pared de tierra
for (let x = -14; x <= 14; x += 0.55) block(scene, 0x8a6a40, TX + x - 0.05, TX + x + 0.05, 0, 1.75, -1.18, -1.1, 0.01);      // estacas
block(scene, 0x9a7a4a, TX - 15, TX + 15, 1.1, 1.18, -1.17, -1.12, 0.01); block(scene, 0x9a7a4a, TX - 15, TX + 15, 0.45, 0.53, -1.17, -1.12, 0.01);
const bags = [];
{ const r = rng(5); for (let row = 0; row < 2; row++) for (let x = -13; x <= 13; x += 0.52) {
  const b = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.26, 4, 10), flat(row ? 0xc9b48a : 0xb8a074)), 0.012); b.rotation.z = PI / 2; b.scale.set(1, 1, 0.75);
  b.position.set(TX + x + (row ? 0.26 : 0) + (r() - 0.5) * 0.05, 2.08 + row * 0.22, -1.32); scene.add(b); bags.push(b); } }
surface(scene, tex.cobble({ base: '#7f6447', line: '#634a32', rows: 8, cols: 8, seed: 7 }, 18, 10), 40, 26, TX, 2.0, -14.3, true);  // tierra de nadie
hills(scene, TX, -24, [[-7, 6, 0x9aa58c], [0, 7, 0x8b9a7e], [8, 6, 0x9aa58c]]);
// árboles pelados del bosque (troncos con ramas)
const bare = [];
{ const r = rng(9);
  for (let i = 0; i < 16; i++) {
    const x = TX - 9 + i * 1.2 + (r() - 0.5) * 0.6, z = -4 - r() * 9, h = 2.2 + r() * 1.6, g = new THREE.Group(); g.position.set(x, 2.0, z); scene.add(g);
    block(g, 0x5a4636, -0.08, 0.08, 0, h, 0.08, -0.08, 0.016);
    for (let j = 0; j < 3; j++) { const br = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.8, 6), flat(0x5a4636)), 0.01); const s = j % 2 ? 1 : -1; br.position.set(s * 0.25, h * (0.5 + 0.17 * j), 0); br.rotation.z = -s * 0.8; g.add(br); }
    if (i % 3 === 0) for (const [dx, dy, rr] of [[0, 0, 0.42], [-0.3, -0.1, 0.3], [0.3, -0.05, 0.32]]) { const cl = outlined(new THREE.Mesh(new THREE.SphereGeometry(rr, 14, 10), flat(0x6f8a4a)), 0.016); cl.position.set(dx, h + dy, 0); g.add(cl); }
    bare.push(g);
  } }
for (const [x, y, s] of [[-3, 7.4, 1.1], [3.5, 8.2, 0.9], [0.5, 9.3, 0.8]]) k.cloud(TX + x, y, -14, s);
// alambre de púas sobre el parapeto
for (let x = -12; x <= 12; x += 1.4) { block(scene, 0x5a4636, TX + x - 0.03, TX + x + 0.03, 2.0, 2.6, -2.2, -2.26, 0.008); }
{ const pts = []; for (let i = 0; i <= 120; i++) { const u = i / 120; pts.push(V(TX - 12 + 24 * u, 2.45 + 0.06 * Math.sin(u * 140), -2.23 + 0.05 * Math.cos(u * 140))); }
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.008, 4), INK)); }

// explosiones: columna de terrones + humo gris (sin fogonazo)
const BOOMS = [];
{ const r = rng(21); let t0 = 1.3;
  while (t0 < STOP - 0.3) { BOOMS.push({ t0, x: TX + (r() - 0.5) * 8, z: -3.2 - r() * 6, s: 0.8 + r() * 0.5 }); t0 += 0.75 + r() * 0.7; }
  BOOMS.push({ t0: -0.5, x: TX + 0.85, z: -2.4, s: 0.9, low: true }, { t0: -0.15, x: TX - 0.95, z: -2.5, s: 0.85, low: true }, { t0: 0.9, x: TX - 1.55, z: -3.0, s: 0.95, low: true });
  BOOMS.push({ t0: T.eran - 0.05, x: TX + 0.6, z: -1.95, s: 1.25, near: true }, { t0: T.cano - 0.1, x: TX - 0.9, z: -2.0, s: 1.25, near: true }, { t0: T.amor, x: TX + 1.9, z: -2.2, s: 1.1, near: true });
  BOOMS.sort((a, b) => a.t0 - b.t0); }
const LIFE = 1.7, SLOTS = 5;
const boomPool = Array.from({ length: SLOTS }, () => ({
  dirt: Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), flat(0x6b4a2e)); m.visible = false; scene.add(m); return m; }),
  smoke: Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), new THREE.MeshBasicMaterial({ color: 0xa49e92, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; }),
}));
const clods = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), flat(0x5e4430)); m.visible = false; scene.add(m); return m; });
function poseBooms(t) {
  boomPool.forEach(p => { p.dirt.forEach(m => { m.visible = false; }); p.smoke.forEach(m => { m.visible = false; }); });
  clods.forEach(m => { m.visible = false; });
  if (!inTR(t)) return;
  let slot = 0;
  for (const b of BOOMS) {
    const u = t - b.t0; if (u < 0 || u > LIFE || b.t0 > STOP || slot >= SLOTS) continue;
    const p = boomPool[slot++];
    p.dirt.forEach((m, i) => { const a = i / 8 * 2 * PI, vx = Math.cos(a) * 0.9 * b.s, vy = (3.2 + (i % 3) * 0.8) * b.s, y = 2.0 + vy * u - 4.8 * u * u;
      m.visible = y > 1.95; m.position.set(b.x + vx * u, 2.0 + (y - 2.0) * (b.low ? 0.62 : 1), b.z + Math.sin(a) * 0.5 * u); m.scale.setScalar(b.s * (0.7 + 0.3 * (i % 3))); });
    p.smoke.forEach((m, i) => { const uu = clamp01(u / LIFE); m.visible = true; m.position.set(b.x + (i - 2) * 0.22 * b.s, 2.1 + (0.4 + i * 0.25) * b.s * Math.sqrt(uu) * (b.low ? 0.9 : 2), b.z - 0.1 * i);
      m.scale.setScalar(b.s * (0.5 + 1.4 * uu) * (0.7 + 0.12 * i)); m.material.opacity = 0.85 * (1 - uu) * Math.min(1, u * 6); });
    if (b.near) clods.forEach((m, i) => { const uu = u - 0.25 - (i % 5) * 0.06; if (uu < 0) return; const y = 2.4 - 5 * uu * uu; m.visible = y > 0.05; m.position.set(b.x - 1.4 + (i * 0.23) % 2.8, y, -0.9 + (i % 4) * 0.35); });
  }
}

// personajes de la trinchera
const HX = -0.2, HZ = 0.25, SX = -1.45, SZ = 0.0, CX = 1.35, CZ = -0.1, BX = 0.55, BZ = 0.55;
const handler = soldier({ hair: 0x6b4a2a });
const sarge = soldier({ hair: 0x2b2118, mustache: true, detail: ['belt', 'buttons', 'badge'] });
const cmdr = soldier({ hair: 0x3a2a1e, detail: ['belt', 'collar', 'tie'], trim: 0x8a7a4a });
const row = [];                                     // fila de cascos a lo largo de la trinchera (los "500")
{ const r = rng(33); for (let i = 0; i < 22; i++) { let x = -8.5 + i * 0.8 + (r() - 0.5) * 0.2; if (x > -2.3 && x < 2.0) continue;
  const g = new THREE.Group(); g.position.set(TX + x, 0, -0.75 + (r() - 0.5) * 0.25); scene.add(g);
  const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.5, 4, 12), flat(OLIVE)), 0.016); body.position.y = 0.75; g.add(body);
  const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), flat(0xf0c8a0)), 0.016); hd.position.y = 1.32; g.add(hd);
  const dm = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 8, 0, 2 * PI, 0, PI / 2), flat(OLIVE_H)), 0.012); dm.scale.y = 0.62; dm.position.y = 1.42; g.add(dm);
  const br = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.02, 20), flat(OLIVE_H)), 0.01); br.position.y = 1.42; g.add(br);
  for (const sd of [-1, 1]) { const ey = new THREE.Mesh(new THREE.CircleGeometry(0.03, 10), INK); ey.position.set(sd * 0.08, 1.34, 0.235); g.add(ey); }
  g.userData = { k: r() * 6, x0: g.position.x }; row.push(g); } }
// la canasta de palomas sobre un cajón
block(scene, 0x7a5a32, TX + BX - 0.34, TX + BX + 0.34, 0, 0.5, BZ - 0.25, BZ + 0.25, 0.014);
picture(scene, 0.5, 0.3, TX + BX, 0.27, BZ + 0.255, (g, W, H) => { g.fillStyle = '#7a5a32'; g.fillRect(0, 0, W, H); g.font = '800 70px Montserrat'; g.fillStyle = '#e8d9a8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('U.S.', W / 2, H / 2 + 4); });
const basket = new THREE.Group(); basket.position.set(TX + BX, 0.5, BZ); scene.add(basket);
{ const wick = tex.planks({ base: '#c99a52', line: '#8a6230', n: 10, seed: 4 }, 1, 1);
  for (const [w, h, x, z, ry] of [[0.62, 0.3, 0, 0.21, 0], [0.62, 0.3, 0, -0.21, 0], [0.42, 0.3, 0.31, 0, PI / 2], [0.42, 0.3, -0.31, 0, PI / 2]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: wick, side: THREE.DoubleSide })); m.position.set(x, 0.15, z); m.rotation.y = ry; basket.add(m); }
  block(basket, 0x8a6230, -0.32, 0.32, 0.29, 0.32, 0.22, 0.2, 0.008); block(basket, 0x8a6230, -0.32, 0.32, 0.0, 0.03, 0.22, -0.22, 0.008); }
const minis = [0, 1, 2, 3].map(i => { const p = makePigeon(0.5); p.slot = V(TX + BX - 0.2 + i * 0.13, 0.62, BZ - 0.05 + (i % 2) * 0.08); return p; });
const MINI_GO = [T.pedian - 0.1, T.msj + 0.05, T.lleg + 0.1, T.cano + 0.3];
// la libreta del comandante
const note = textPanel(0.42, 0.52, 512); scene.add(note);
const NOTE_LINES = ['WE ARE ALONG THE', 'ROAD 276.4', 'OUR ARTILLERY IS', 'DROPPING A BARRAGE', 'DIRECTLY ON US.', 'FOR HEAVENS SAKE', 'STOP IT.'];
let noteN = -1;
function drawNote(n) {
  if (n === noteN) return; noteN = n;
  note.userData.draw((g, W, H) => {
    g.fillStyle = '#fbf6e4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#9fc4e0'; g.lineWidth = 3; for (let y = 90; y < H; y += 74) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
    g.fillStyle = '#20305a'; g.font = '800 38px Montserrat'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    NOTE_LINES.slice(0, n).forEach((l, i) => { g.fillStyle = i >= 2 && i <= 6 ? '#1e2a66' : '#4a5a80'; g.fillText(l, 26, 80 + i * 74); });
  });
}
drawNote(0);
const pencil = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), flat(0xf2c230)), 0.006); scene.add(pencil);
const roll = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 10), flat(0xfbf6e4)), 0.006); scene.add(roll);
// el enemigo que rodea (asoma de los arbustos de enfrente)
const bushes = [];
for (const [x, z, s] of [[-1.9, -4.2, 1.0], [-0.3, -5.3, 1], [1.5, -4.5, 1.0], [3.0, -5.6, 1], [-3.4, -5.4, 1], [-6, -6, 1.2], [6.3, -6.2, 1.2]]) {
  const g = new THREE.Group(); g.position.set(TX + x, 2.0, z); scene.add(g);
  for (const [dx, dy, r] of [[0, 0.25, 0.42], [-0.4, 0.15, 0.32], [0.4, 0.18, 0.34]]) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(r * s, 14, 10), flat(0x6a8a46)), 0.016); b.position.set(dx * s, dy * s, 0); g.add(b); }
  bushes.push(g);
}
const peekers = [[-1.9, -4.45], [-0.3, -5.55], [1.5, -4.75], [3.0, -5.85], [-3.4, -5.65]].map(([x, z]) => { const e = enemyT(); e.home = { x: TX + x, z }; return e; });

// =====================================================================================
// ARTILLERÍA (x = 40): los cañones propios
// =====================================================================================
surface(scene, tex.grass({ base: '#8a9a5a', blade: '#6f7f44', light: '#a3b36a', seed: 4 }, 14, 10), 30, 26, AX, 0.001, 0, true);
hills(scene, AX, -14, [[-6, 6, 0xa8b894], [1, 7, 0x98aa84], [8, 6, 0xa8b894]]);
k.cloud(AX - 2.5, 6.6, -12, 1); k.cloud(AX + 3, 7.6, -12, 0.9);
k.tree(AX - 4.5, -4.5, { h: 2.6, leaf: 0x6f8a4a }); k.tree(AX + 4.8, -5.2, { h: 2.4, leaf: 0x7a9a52 }); k.tree(AX - 1.0, -7.5, { h: 2.8, leaf: 0x6f8a4a, pine: true });
function makeGun(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  block(g, 0x55602c, -0.2, 1.6, 0.18, 0.32, 0.14, -0.14, 0.014); g.children[g.children.length - 1].rotation.z = -0.12; g.children[g.children.length - 1].position.y -= 0.1;          // contera
  block(g, 0x55602c, -0.04, 0.04, 0.45, 1.2, -0.42, 0.42, 0.014);                                                                  // escudo
  const wheels = [0.46, -0.46].map(wz => k.wheel(g, 0, 0.5, wz, 0.5));
  wheels.forEach(w => { for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.9), basic(0x5a4636)); sp.rotation.z = i * PI / 6; sp.position.z = 0.008; w.add(sp); } });
  const bar = new THREE.Group(); bar.position.set(0, 0.85, 0); bar.rotation.z = -0.3; g.add(bar); g.rotation.y = -0.55;
  const tube = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 1.6, 16), flat(0x4a5426)), 0.012); tube.rotation.z = PI / 2; tube.position.x = -0.55; bar.add(tube);
  const cradle = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.2), flat(0x55602c)), 0.012); cradle.position.x = 0.05; bar.add(cradle);
  const smoke = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: 0xd8d4c8, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  return { g, bar, tube, smoke };
}
const guns = [makeGun(AX - 0.4, -0.6), makeGun(AX + 2.3, -1.9)];
const GUN_FIRE = [[c[1] - 0.3, c[1] + 0.85, T.eran - 0.2], [c[1] + 0.25, c[1] + 1.4]];
const crew = [soldier({ hair: 0x2b2118 }), soldier({ hair: 0x6b4a2a, mustache: true })];
for (let i = 0; i < 3; i++) block(scene, 0x7a5a32, AX + 2.1 + i * 0.05, AX + 2.55 + i * 0.05, i * 0.22, 0.22 + i * 0.22, 0.6, 0.25, 0.012);
picture(scene, 0.4, 0.16, AX + 2.32, 0.11, 0.61, (g, W, H) => { g.fillStyle = '#7a5a32'; g.fillRect(0, 0, W, H); g.font = '800 64px Montserrat'; g.fillStyle = '#e8d9a8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('U.S.', W / 2, H / 2 + 3); });
function poseGuns(t) {
  guns.forEach((gn, i) => {
    let rec = 0; gn.smoke.forEach(m => { m.visible = false; });
    for (const f of GUN_FIRE[i]) {
      const u = t - f; if (u < 0 || u > 1.4) continue;
      rec = Math.max(rec, u < 0.08 ? u / 0.08 : Math.exp(-5 * (u - 0.08)));
      gn.bar.updateMatrixWorld(); const mz = gn.bar.localToWorld(tmp.set(-1.38, 0, 0));
      gn.smoke.forEach((m, j) => { const uu = clamp01(u / 1.4); m.visible = true; m.position.set(mz.x - 0.5 * uu * (1 + j * 0.3) - 0.1 * j, mz.y + 0.25 * uu * j + 0.05 * j, mz.z + 0.08 * (j - 3)); m.scale.setScalar(0.5 + 1.7 * uu + 0.1 * j); m.material.opacity = 0.8 * (1 - uu); });
    }
    gn.tube.position.x = -0.55 + 0.28 * rec; gn.g.position.y = 0.02 * rec * Math.sin(t * 60);
  });
}
function poseArt(t) {
  const on = t >= c[1] - 0.6 && t < T.eran;
  guns.forEach(g => { g.g.visible = on; }); if (!on) { hide(...crew); guns.forEach(g => g.smoke.forEach(m => { m.visible = false; })); return; }
  poseGuns(t);
  const ear = win(t, c[1] - 0.45, T.eran, 0.15);
  P(crew[0], { x: AX + 1.0, z: 0.3, face: -0.5, look: V(AX - 1.2, 1.2, 0), crouch: 0.2, handL: V(AX + 0.77, 1.42, 0.35), handR: V(AX + 1.23, 1.42, 0.35), wL: ear, wR: ear, ...moodAt(t, [[0, 'effort'], [c[1] + 0.9, 'neutral']]) }, t, 3);
  const load = prog(t, c[1] + 0.9, c[1] + 1.6);
  P(crew[1], { x: AX + 1.75, z: 0.95, face: -0.6, look: V(AX + 0.2, 1.0, 0), lean: 0.2 * load, handL: V(AX + 1.45, 0.95 + 0.1 * load, 1.15), handR: V(AX + 1.55, 0.95 + 0.1 * load, 1.2), mood: 'effort' }, t, 4);
}
const shell = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 12), flat(0xd9a441)), 0.01); scene.add(shell);

// =====================================================================================
// VUELO (x = 80): el bosque, el enemigo en los arbustos
// =====================================================================================
surface(scene, tex.grass({ base: '#6f9a4a', blade: '#5a823a', light: '#86b05a', seed: 8 }, 14, 10), 30, 26, FX, 0.001, 0, true);
hills(scene, FX, -14, [[-6, 6, 0x8fb07a], [1, 7.5, 0x7fa06c], [8, 6, 0x8fb07a]]);
for (const [x, y, s] of [[-3, 6.2, 1.1], [2.5, 7.2, 1], [0, 8.6, 0.8], [5, 5.8, 0.9]]) k.cloud(FX + x, y, -11, s);
{ const r = rng(12); for (let i = 0; i < 14; i++) k.tree(FX - 7 + i * 1.05 + (r() - 0.5) * 0.5, -2.5 - r() * 5, { h: 2.4 + r() * 1.6, pine: i % 3 === 1, leaf: [0x5f8a44, 0x6f9a4a, 0x4f7a3a][i % 3] }); }
const fBush = [];
for (const [x, z] of [[-1.6, 0.9], [-0.3, 1.25], [1.0, 0.95], [-2.8, 1.1]]) {
  const g = new THREE.Group(); g.position.set(FX + x, 0, z); scene.add(g);
  for (const [dx, dy, r] of [[0, 0.3, 0.42], [-0.38, 0.2, 0.32], [0.38, 0.22, 0.34]]) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(0x4f7a3a)), 0.016); b.position.set(dx, dy, 0); g.add(b); }
  fBush.push(g);
}
const shooters = [[-1.55, 0.45], [-0.25, 0.75], [1.05, 0.5]].map(([x, z]) => { const e = enemyT(); e.home = { x: FX + x, z }; return e; });
const rifles = shooters.map(() => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 8), flat(0x4a3a2a)), 0.008); scene.add(m); return m; });
const rSmoke = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe6e2d8, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const SHOTS = [T.disp - 0.05, T.disp + 0.3, HIT - 0.05];

// =====================================================================================
// RUTA (x = 120): la cinta que corre (el fondo se mueve; la paloma y el auto quedan en cuadro)
// =====================================================================================
const VEL = 7.5;                                // m/s del fondo
surface(scene, tex.grass({ base: '#86b05a', blade: '#6f9a4a', light: '#9bc46a', seed: 15 }, 14, 10), 40, 26, RX, 0.001, 0, true);
{ const road = surface(scene, tex.cobble({ base: '#b3a995', line: '#8f8674', rows: 3, cols: 10, seed: 3 }, 12, 1), 40, 1.6, RX, 0.004, 0.55, true); road.material.color.set(0xdddddd); }
hills(scene, RX, -14, [[-6, 6, 0xa3c98a], [1, 7.5, 0x93bb7c], [8, 6, 0xa3c98a]]);
for (const [x, y, s] of [[-3, 6.4, 1.1], [3, 7.4, 0.9]]) k.cloud(RX + x, y, -12, s);
const belt = [];                                // cosas que pasan: álamos, postes, rayas de la ruta
{ const r = rng(17);
  for (let i = 0; i < 12; i++) { const g = k.tree(0, 0, { h: 2.8, pine: true, leaf: i % 2 ? 0x5f8a44 : 0x6f9a4a }); belt.push({ g, x0: i * 2.2, z: -1.6 - r() * 0.8, span: 26.4 }); }
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.07), basic(0xf3ecd6)); m.rotation.x = -PI / 2; scene.add(m); belt.push({ g: m, x0: i * 1.6, z: 0.55, y: 0.008, span: 22.4 }); } }
function signPost(text, w = 1.3, h = 0.55, bg = '#f3e2bd') {
  const g = new THREE.Group(); scene.add(g);
  block(g, 0x7a5a32, -0.05, 0.05, 0, 2.15, 0.05, -0.05, 0.012);
  const p = picture(g, w, h, 0, 2.15 + h / 2, 0.06, (c2, W, H) => { c2.fillStyle = bg; c2.fillRect(0, 0, W, H); c2.strokeStyle = '#1e1428'; c2.lineWidth = 16; c2.strokeRect(8, 8, W - 16, H - 16); c2.font = `800 ${Math.round(Math.min(H * 0.5, (W - 70) / (text.length * 0.66)))}px Montserrat`; c2.fillStyle = '#1e1428'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(text, W / 2, H / 2 + 4); }, 512);
  return g;
}
const kmSign = signPost('CUARTEL 40 km', 1.3, 0.42);
const clockSign = new THREE.Group(); scene.add(clockSign);
{ block(clockSign, 0x7a5a32, -0.05, 0.05, 0, 1.6, 0.05, -0.05, 0.012);
  const face = picture(clockSign, 0.9, 0.9, 0, 2.05, 0.06, (g, W, H) => { g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, H / 2, W / 2, 0, 7); g.fill(); g.fillStyle = '#fbf6e4'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 16, 0, 7); g.fill();
    g.fillStyle = '#d9534a'; g.beginPath(); g.moveTo(W / 2, H / 2); g.arc(W / 2, H / 2, W / 2 - 26, -PI / 2, -PI / 2 + 2 * PI * 25 / 60); g.closePath(); g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#1e1428'; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g.fillRect(W / 2 + Math.sin(a) * (W / 2 - 40) - 5, H / 2 - Math.cos(a) * (W / 2 - 40) - 5, 10, 10); }
    g.font = '800 64px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('25 MIN', W / 2, H * 0.72); }, 512);
  const hand = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.34), INK); hand.geometry.translate(0, 0.17, 0); hand.position.set(0, 2.05, 0.07); clockSign.add(hand); clockSign.userData.hand = hand; }
const SIGN_KM = T.cuar - 0.2, SIGN_CLK = T.veint + 0.1;                 // cuándo pasa cada poste por el centro
const car = new THREE.Group(); scene.add(car);
{ block(car, 0x55602c, -0.95, 0.95, 0.3, 0.68, 0.36, -0.36, 0.016); block(car, 0x4a5426, 0.35, 0.95, 0.68, 0.82, 0.32, -0.32, 0.014);
  block(car, 0x2b2f3a, -0.25, -0.18, 0.68, 1.15, 0.3, -0.3, 0.01); const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42), new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.6 })); glass.rotation.y = PI / 2; glass.position.set(-0.21, 0.94, 0); car.add(glass);
  block(car, 0x2b2f3a, -0.95, -0.25, 0.68, 0.74, 0.36, -0.36, 0.01);
  const lampF = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), flat(0xffe9a3)), 0.01); lampF.rotation.z = PI / 2; lampF.position.set(0.98, 0.72, 0.25); car.add(lampF);
  block(car, 0x4a5426, -0.15, 0.4, 0.34, 0.62, 0.37, 0.36, 0.008); }
const carWheels = [[-0.6, 0.38], [0.6, 0.38]].map(([x, z]) => k.wheel(car, x, 0.3, z, 0.3));
const driver = soldier({ hair: 0x2b2118 });
const CAR = { x: RX - 0.1, z: 0.35 };

// =====================================================================================
// PALOMAR (x = 160): el cuartel
// =====================================================================================
surface(scene, tex.grass({ base: '#8fb860', blade: '#74a04a', light: '#a5cc70', seed: 19 }, 14, 10), 30, 26, PX, 0.001, 0, true);
hills(scene, PX, -14, [[-6, 6, 0xa3c98a], [1, 7.5, 0x93bb7c], [8, 6, 0xa3c98a]]);
for (const [x, y, s] of [[-3, 6.4, 1.1], [3, 7.4, 0.9], [0.5, 8.6, 0.7]]) k.cloud(PX + x, y, -12, s);
k.tree(PX - 3.8, -3.6, { h: 2.8 }); k.tree(PX + 4.1, -4.2, { h: 2.6, leaf: 0x6fae4d });
// carpas del cuartel
for (const [x, z] of [[-2.6, -3.2], [3.0, -3.6]]) { const tent = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.3, 4), flat(0xb8b080)), 0.02); tent.rotation.y = PI / 4; tent.position.set(PX + x, 0.65, z); scene.add(tent); }
const LOFT = { x: PX + 0.55, z: -0.7, y: 1.35 };
{ const L = new THREE.Group(); L.position.set(LOFT.x, 0, LOFT.z); scene.add(L);
  for (const [x, z] of [[-0.75, -0.4], [0.75, -0.4], [-0.75, 0.35], [0.75, 0.35]]) block(L, 0x7a5a32, x - 0.05, x + 0.05, 0, LOFT.y, z + 0.05, z - 0.05, 0.012);
  block(L, 0xd9c9a0, -0.85, 0.85, LOFT.y, LOFT.y + 1.1, 0.4, -0.5, 0.016);
  const roof = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.7, 4), flat(0xa8503a)), 0.02); roof.rotation.y = PI / 4; roof.scale.z = 0.7; roof.position.set(0, LOFT.y + 1.45, -0.05); L.add(roof);
  picture(L, 1.5, 0.75, 0, LOFT.y + 0.5, 0.405, (g, W, H) => { g.fillStyle = '#d9c9a0'; g.fillRect(0, 0, W, H); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const x = 30 + i * (W - 60) / 4, y = 26 + j * (H - 40) / 2; g.fillStyle = '#1e1428'; g.beginPath(); g.roundRect(x + 14, y + 10, (W - 60) / 4 - 28, (H - 40) / 2 - 24, 30); g.fill(); } }, 512);
  block(L, 0x9a7a4a, -0.85, 0.85, LOFT.y - 0.02, LOFT.y + 0.05, 0.75, 0.38, 0.012);                       // tabla de aterrizaje
  picture(L, 1.2, 0.28, 0, LOFT.y + 1.0, 0.41, (g, W, H) => { g.fillStyle = '#55602c'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); g.font = '800 70px Montserrat'; g.fillStyle = '#f3ecd6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CUARTEL', W / 2, H / 2 + 4); }, 512);
}
const keeper = soldier({ hair: 0xc98a3a, detail: ['apron', 'belt'], trim: 0xe8e0c8 });
const homers = [0, 1, 2].map(() => makePigeon(0.45));
const paper = outlined(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.38), new THREE.MeshBasicMaterial({ map: cvTex(256, 320, (g, W, H) => { g.fillStyle = '#fbf6e4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); g.fillStyle = '#2a3a70'; for (let i = 0; i < 7; i++) g.fillRect(28, 40 + i * 38, W - 56 - (i % 3) * 30, 12); }), side: THREE.DoubleSide })), 0.008); scene.add(paper);

// =====================================================================================
// MUSEO (x = 200)
// =====================================================================================
surface(scene, tex.stripes({ a: '#e9e2d2', b: '#ddd4c0', dot: '#cfc4aa' }, 16, 6), 26, 9, MX, 4.5, -2.6);
surface(scene, tex.planks({ base: '#7a6a5a', line: '#5a4a3a', n: 5 }, 16, 1), 26, 0.9, MX, 0.45, -2.59); k.plane(scene, INK, 26, 0.05, MX, 0.92, -2.58);
surface(scene, tex.tiles({ base: '#c9b48a', line: '#9a8460', n: 6, seed: 3 }, 12, 7), 26, 14, MX, 0.001, 2.5, true);
for (const x of [-2.6, 2.6]) block(scene, 0xe0d6c0, MX + x - 0.22, MX + x + 0.22, 0, 4.5, -2.2, -2.55, 0.016);
const museoSign = picture(scene, 1.9, 0.45, MX, 3.45, -2.57, (g, W, H) => { g.fillStyle = '#2b3a55'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e8c25a'; g.lineWidth = 8; g.strokeRect(8, 8, W - 16, H - 16); g.font = '800 72px Montserrat'; g.fillStyle = '#f3e2bd'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MUSEO', W / 2, H / 2 + 3); }, 768);
// cuadros de soldados y palomas en la pared
picture(scene, 0.8, 1.0, MX - 1.6, 2.3, -2.57, (g, W, H) => { g.fillStyle = '#c9b48a'; g.fillRect(0, 0, W, H); g.fillStyle = '#6f7d3c'; g.beginPath(); g.arc(W / 2, H * 0.62, W * 0.26, 0, 7); g.fill(); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(W / 2, H * 0.35, W * 0.16, 0, 7); g.fill(); g.fillStyle = '#55602c'; g.fillRect(W * 0.22, H * 0.24, W * 0.56, H * 0.05); g.strokeStyle = '#5a4636'; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18); });
picture(scene, 0.8, 0.8, MX + 1.6, 2.4, -2.57, (g, W, H) => { g.fillStyle = '#a9c6dc'; g.fillRect(0, 0, W, H); g.fillStyle = '#8f9ab2'; g.beginPath(); g.ellipse(W / 2, H * 0.55, W * 0.28, H * 0.18, -0.2, 0, 7); g.fill(); g.beginPath(); g.arc(W * 0.7, H * 0.38, W * 0.1, 0, 7); g.fill(); g.strokeStyle = '#5a4636'; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18); });
// vitrina
const VIT = { x: MX, z: -0.6, y: 0.95 };
block(scene, 0x5a4636, VIT.x - 0.6, VIT.x + 0.6, 0, VIT.y, VIT.z + 0.45, VIT.z - 0.45, 0.016);
{ const geo = new THREE.BoxGeometry(1.15, 1.05, 0.85);
  const glass = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.12, depthWrite: false })); glass.position.set(VIT.x, VIT.y + 0.53, VIT.z); scene.add(glass);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x1e1428 })); e.position.copy(glass.position); scene.add(e); }
block(scene, 0x8a6230, VIT.x - 0.12, VIT.x + 0.12, VIT.y, VIT.y + 0.18, VIT.z + 0.12, VIT.z - 0.12, 0.01);
const star = makePigeon(0.8, { capsule: false });
// placa con el sexo (se redibuja)
const plate = textPanel(0.9, 0.3, 512); plate.position.set(VIT.x, VIT.y - 0.28, VIT.z + 0.46); scene.add(plate);
let plateState = '';
function drawPlate(state) {
  if (state === plateState) return; plateState = state;
  plate.userData.draw((g, W, H) => {
    g.fillStyle = '#e8c25a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
    g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 46px Montserrat'; g.fillText('CHER AMI · 1918', W / 2, H * 0.32);
    g.font = state === 'macho' ? '800 58px Montserrat' : '800 40px Montserrat'; g.fillStyle = state === 'macho' ? '#2f6a2f' : '#8a2f3f'; g.fillText(state === 'macho' ? 'MACHO' : state === 'hembra' ? '¿HEMBRA?' : '¿MACHO O HEMBRA?', W / 2, H * 0.72);
  });
}
drawPlate('?');
// Cruz de Guerra: cruz de bronce con cinta verde y roja
const medal = new THREE.Group(); scene.add(medal);
{ const rib = picture(medal, 0.16, 0.2, 0, 0.16, 0, (g, W, H) => { const cols = ['#2f7a3a', '#d63c3c']; for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % 2]; g.fillRect(i * W / 8, 0, W / 8 + 1, H); } g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); }, 128);
  const BR = flat(0xc8913a);
  for (const r of [0, PI / 2]) { const arm = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.02), BR), 0.006); arm.rotation.z = r; medal.add(arm); }
  const ctr = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.025, 16), flat(0xe0b24a)), 0.006); ctr.rotation.x = PI / 2; ctr.position.z = 0.01; medal.add(ctr); }
medal.position.set(VIT.x + 0.38, VIT.y + 0.45, VIT.z + 0.2);
const historian = makeToon({ shirt: 0x8a6a4a, hair: 0xd8d8d8, detail: ['collar', 'tie', 'buttons'], trim: 0xfaf6ee }); scene.add(historian.root);
for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.009, 6, 20), INK); r.position.set(s * 0.118, 0.01, 0.295); historian.head.add(r); }
const lupa = new THREE.Group(); scene.add(lupa);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 24), flat(0x3a3f4d)), 0.006); lupa.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.45 })); lupa.add(gl);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 8), flat(0x7a4424)), 0.006); hd.position.y = -0.2; lupa.add(hd); }
const doc = outlined(new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.42), new THREE.MeshBasicMaterial({ map: cvTex(256, 320, (g, W, H) => { g.fillStyle = '#efe2c4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); g.font = '800 64px Montserrat'; g.fillStyle = '#5a4636'; g.textAlign = 'center'; g.fillText('1918', W / 2, 80); g.fillStyle = '#8a7a64'; for (let i = 0; i < 5; i++) g.fillRect(30, 120 + i * 36, W - 60 - (i % 2) * 40, 12); }), side: THREE.DoubleSide })), 0.008); scene.add(doc);
const visA = makeToon({ shirt: 0xd96a8a, skin: 0xf6d8bc, hair: 0x6b4a2a, detail: ['collar'] }); scene.add(visA.root);
const visB = makeToon({ shirt: 0x3b6fb0, hair: 0x2b2118, mustache: true, detail: ['buttons'] }); scene.add(visB.root);
const scien = makeToon({ shirt: 0xf4f4f0, skin: 0xe8b890, hair: 0x2b2118, detail: ['collar', 'buttons'], trim: 0xdfe3ea }); scene.add(scien.root);
for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.009, 6, 20), INK); r.position.set(s * 0.118, 0.01, 0.295); scien.head.add(r); }
function holdSign(text, bg) { const g = new THREE.Group(); scene.add(g); const p = k.sign(text, 0.4, 0.22, { bg }); p.position.y = 0.3; g.add(p); const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 6), flat(0x7a4424)), 0.006); st.position.y = 0.0; g.add(st); return g; }
const signH = holdSign('HEMBRA', '#f6c6d6'), signM = holdSign('MACHO', '#bfd8f2');
const tube = new THREE.Group(); scene.add(tube);
{ const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.6 })); tube.add(tb);
  const liq = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.09, 12), flat(0x59c36a)), 0.005); liq.position.y = -0.06; tube.add(liq); }
const dna = new THREE.Group(); scene.add(dna);
{ for (let i = 0; i < 14; i++) { const a = i * 0.55, y = i * 0.1 - 0.7;
    for (const [s, col] of [[1, 0x3b82c4], [-1, 0xd63c3c]]) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(col)), 0.008); b.position.set(s * 0.22 * Math.cos(a), y, s * 0.22 * Math.sin(a)); dna.add(b); }
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.44, 6), flat(0xe8c25a)); rung.rotation.z = PI / 2; rung.rotation.y = -a; rung.position.y = y; dna.add(rung); } }
dna.position.set(MX + 1.5, 1.5, 0.3);

// =====================================================================================
// La paloma protagonista
// =====================================================================================
const hero = makePigeon(0.6, { capsule: true });
const ph = V(0, 0, 0);                         // dónde está la cabeza de la paloma (para signos y carteles)
/** Trayectoria en el VUELO: sale por la izquierda, le pegan, cae, se recupera y sale por arriba a la derecha. */
function flightPos(t, out) {
  const t0 = T.enem - 0.1, xH = FX - 0.6 + 1.0 * (HIT - t0), yH = 3.2;
  if (t < HIT) return out.set(FX - 0.6 + 1.0 * (t - t0), 3.2 + 0.08 * Math.sin(t * 5), -0.2);
  if (t < REC) { const u = prog(t, HIT, HIT + 0.85); return out.set(xH + 0.35 * u, yH - 1.95 * u + 0.06 * Math.sin(t * 20) * (1 - u), -0.2 + 0.4 * u); }
  const u = lin(t, REC, c[10]); return out.set(xH + 0.35 + 1.6 * u * u, 1.25 + 2.0 * u ** 1.4, 0.2 - 0.3 * u);
}
const fpos = V(0, 0, 0), fprev = V(0, 0, 0);
/** Dónde sostiene el soldado a la paloma (entre las dos manos). */
const holdPos = (t, out) => out.set(HX + 0.46, 0.82 + 0.8 * prog(t, RELEASE - 0.55, RELEASE), HZ + 0.44);
function poseHero(t) {
  hero.cap.visible = true;
  if (t < RELEASE) {                                      // en las manos del soldado (trinchera)
    const atBasket = false;
    if (atBasket) { hero.set({ x: TX + BX + 0.2, y: 0.82, z: BZ + 0.05, yaw: -0.3, fold: 0.1, headTilt: 0.15 * Math.sin(t * 3), headTurn: 0.2 * Math.sin(t * 1.3), sc: 0.62 }); hero.cap.visible = false; }
    else {
      const lift = prog(t, RELEASE - 0.5, RELEASE);
      const pos = holdPos(t, tmp3);
      hero.set({ x: pos.x, y: pos.y - 0.12 + 0.03 * Math.sin(t * 7) + 0.6 * lift, z: pos.z + 0.05, yaw: t < c[3] ? 0.15 : -0.1, fold: 0.12, flap: lift, phase: t * 30,
        headTilt: (t >= c[2] && t < c[3] ? 0.35 * Math.sin(PI * prog(t, T.pal2 - 0.3, T.pal2 + 0.4)) : 0) + 0.06 * Math.sin(t * 2.6), headTurn: t >= T.nuestra && t < c[3] ? 0.5 * win(t, T.nuestra, c[3], 0.25) : 0 });
      hero.cap.visible = t < c[1] ? t > T.pata + 0.1 : t >= T.ult;
    }
  } else if (t < T.enem - 0.1) {                         // sube y sale de la trinchera
    const u = lin(t, RELEASE, T.enem - 0.1);
    hero.set({ x: TX + HX + 0.25 + 1.2 * u, y: 1.1 + 3.0 * u, z: HZ + 0.3 - 0.6 * u, yaw: 0, pitch: 0.6 - 0.3 * u, flap: 1, phase: t * 34 });
  } else if (t < c[10]) {                                 // VUELO
    flightPos(t, fpos);
    const hitU = t >= HIT && t < REC, spin = hitU ? 6 * prog(t, HIT, HIT + 0.85) : 0;
    hero.set({ x: fpos.x, y: fpos.y, z: fpos.z, yaw: 0, pitch: hitU ? -0.5 : t >= REC ? 0.45 : 0.05, roll: hitU ? spin : 0, flap: hitU ? 0.25 : 1, phase: t * (t >= REC ? 40 : 30), tuck: 1, wounded: t >= HIT + 0.2 });
    hero.cap.visible = true;
  } else if (t < c[11]) {                                 // RUTA: a la par del auto
    hero.set({ x: RX + 0.05 + 0.15 * Math.sin(t * 1.3), y: 1.75 + 0.08 * Math.sin(t * 4), z: 0.95, yaw: 0, pitch: 0.05, flap: 1, phase: t * 38, tuck: 1, wounded: true });
  } else if (t < c[13]) {                                 // PALOMAR
    const land = T.lleg2 + 0.35, u = lin(t, c[11] - 0.05, land);
    const bx = LOFT.x - 0.35, by = LOFT.y + 0.05, bz = LOFT.z + 0.6;
    if (t < land) hero.set({ x: lerp(bx - 2.2, bx, u), y: lerp(by + 1.4, by, smooth(u)), z: bz, yaw: 0, pitch: 0.3 * (1 - u), flap: 1, phase: t * 32, tuck: 1 - u, wounded: true });
    else hero.set({ x: bx, y: by + 0.02 * Math.abs(Math.sin(t * 6)), z: bz, yaw: 0.35, roll: 0.06 * Math.sin(t * 5), fold: 0.15, flap: win(t, land, land + 0.6, 0.15), phase: t * 20, wounded: true, headTilt: 0.1 * Math.sin(t * 2), sc: 1 });
    hero.cap.visible = t < T.trae - 0.2;
  } else { hero.root.visible = false; return; }
  hero.root.visible = true;
  hero.head.getWorldPosition(ph);
}

// ---------- trinchera: posar ----------
const head = { h: V(0, 0, 0), s: V(0, 0, 0), c: V(0, 0, 0), k: V(0, 0, 0), hi: V(0, 0, 0), sc: V(0, 0, 0), va: V(0, 0, 0), vb: V(0, 0, 0), d: V(0, 0, 0) };
const toCam = (v, d = 2.6) => V(v.x, v.y, v.z + d);
function poseTrench(t) {
  const on = inTR(t);
  [...row, basket, note, pencil, roll, ...bushes].forEach(o => { o.visible = on; });
  if (!on) { hide(handler, sarge, cmdr, ...peekers); minis.forEach(m => { m.root.visible = false; }); return; }
  const duck = Math.max(win(t, T.eran, T.eran + 1.2, 0.2), win(t, T.cano - 0.05, T.cano + 1.1, 0.2), win(t, T.amor + 0.05, T.amor + 1.0, 0.2));
  const walkOut = t >= c[14];
  // soldado de la paloma
  if (!walkOut) {
    const tying = t < c[1] || (t >= T.atan - 0.2 && t < RELEASE);
    const atBasket = false;
    const throwU = prog(t, RELEASE - 0.55, RELEASE);
    let hp = { x: HX, z: HZ, face: 0.35, crouch: 0.25 * duck, look: ph.clone(), ...moodAt(t, [[0, 'worried'], [c[1], 'surprised'], [c[2], 'worried'], [T.atan, 'effort'], [RELEASE, 'surprised'], [c[13], 'worried'], [STOP + 0.3, 'happy']]) };
    if (atBasket) { hp.face = 0.6; hp.look = V(TX + BX, 0.9, BZ); hp.handL = V(TX + BX - 0.25, 0.95 + 0.25 * win(t, MINI_GO[0] - 0.2, MINI_GO[0] + 0.4, 0.15), BZ + 0.1); hp.wL = 1; hp.handR = V(HX + 0.3, 0.95, HZ + 0.3); hp.wR = 0.4; }
    else if (t < STOP) {
      const hold = V(HX + 0.44, 0.82 + 0.8 * throwU, HZ + 0.42);
      hp.handL = V(hold.x - 0.12, hold.y, hold.z); hp.handR = V(hold.x + 0.16 + (tying ? 0.04 * Math.sin(t * 14) : 0), hold.y + 0.04 + (tying ? 0.05 * Math.sin(t * 11) : 0), hold.z + 0.05); hp.wL = hp.wR = t < RELEASE + 0.2 ? 1 : 1 - prog(t, RELEASE + 0.2, RELEASE + 0.6);
      if (t > RELEASE) hp.look = V(HX + 1.2, 4, -1);
    } else { hp.handL = V(HX - 0.3, 1.7, HZ + 0.2); hp.handR = V(HX + 0.3, 1.7, HZ + 0.2); hp.wL = hp.wR = win(t, STOP + 0.3, c[14], 0.2); hp.y = hop(t, STOP + 0.35, 0.18); hp.look = toCam(V(HX, 1.4, 0)); }
    P(handler, hp, t, 1);
  }
  handler.head.getWorldPosition(head.h);
  // sargento
  if (!walkOut) {
    const burla = win(t, T.sarg - 0.1, c[3], 0.2);
    const sp = { x: SX, z: SZ, face: lerp(0.5, 0.7, burla), crouch: 0.3 * duck, look: burla > 0.5 ? toCam(V(SX, 1.4, 0), 2.6) : t >= c[1] && t < c[2] ? V(SX - 2, 2.6, -6) : ph.clone(),
      ...moodAt(t, [[0, 'worried'], [c[1], 'surprised'], [T.sarg, 'angry'], [T.nuestra, 'surprised'], [c[3], 'worried'], [STOP + 0.25, 'happy']]) };
    if (burla > 0.05) { sp.handR = V(SX + 0.5 + 0.05 * Math.sin(t * 7), 1.2 + 0.08 * Math.sin(t * 9), SZ + 0.4); sp.wR = burla; sp.handL = talk(t, SX, SZ, -1, 2); sp.wL = burla * 0.8; sp.y = hop(t, T.nuestra, 0.1); }
    if (duck > 0.05) { sp.handL = V(SX - 0.18, 1.72, SZ + 0.15); sp.handR = V(SX + 0.18, 1.72, SZ + 0.15); sp.wL = sp.wR = duck; }
    P(sarge, sp, t, 2);
  }
  sarge.head.getWorldPosition(head.s);
  // comandante: escribe la libreta
  if (!walkOut) {
    const writing = win(t, c[5] - 0.1, T.atan + 0.4, 0.25);
    const NP = V(CX - 0.62, 0.97, CZ + 0.62);
    const cp = { x: CX, z: CZ, face: -0.35, crouch: 0.25 * duck + 0.05 * writing, look: writing > 0.5 && t < T.amor ? V(NP.x, NP.y + 0.35, NP.z + 0.8) : t >= T.amor && t < T.atan ? toCam(V(CX, 1.4, 0)) : ph.clone(),
      ...moodAt(t, [[0, 'worried'], [c[1], 'surprised'], [c[2], 'neutral'], [c[4], 'worried'], [c[5], 'effort'], [T.amor, 'worried'], [STOP + 0.25, 'happy']]) };
    if (writing > 0.05) { cp.handL = V(NP.x - 0.12, NP.y, NP.z); cp.wL = writing; cp.handR = V(NP.x + 0.27 + 0.03 * Math.sin(t * 9), NP.y - 0.02 + 0.03 * Math.sin(t * 13), NP.z + 0.06); cp.wR = writing; }
    if (t >= T.atan - 0.2 && t < RELEASE) { cp.handR = V(HX + 0.65, 1.05, HZ + 0.45); cp.wR = win(t, T.atan - 0.2, T.ult + 0.6, 0.2); }
    if (t >= STOP) { cp.handR = V(CX + 0.32, 1.75, CZ + 0.2); cp.wR = win(t, STOP + 0.3, c[14], 0.2); cp.y = hop(t, STOP + 0.5, 0.14); cp.look = toCam(V(CX, 1.4, 0)); }
    P(cmdr, cp, t, 3);
    // libreta / lápiz / rollito
    note.visible = writing > 0.05 && t < T.atan; note.position.copy(NP).add(tmp.set(0, 0.1, 0.02)); note.rotation.set(-0.45, 0.25, 0.04 * Math.sin(t * 2));
    const nl = t < c[5] ? 0 : t < T.art ? 2 : t < T.amor ? 5 : 7; drawNote(t < T.escr ? 0 : Math.min(7, nl + Math.floor(prog(t, T.escr, T.escr + 0.4) * 2)));
    pencil.visible = note.visible; cmdr.hand(1, tmp); pencil.position.copy(tmp).add(tmp2.set(-0.04, 0.06, 0.02)); pencil.rotation.set(0.3, 0, 0.6);
    roll.visible = t >= T.atan - 0.2 && t < T.ult + 0.3; cmdr.hand(1, tmp); roll.position.copy(tmp).lerp(tmp2.set(hero.root.position.x + 0.03, hero.root.position.y + 0.12, hero.root.position.z + 0.1), prog(t, T.atan + 0.3, T.ult + 0.2)); roll.rotation.set(0, 0, PI / 2);
  } else { note.visible = pencil.visible = roll.visible = false; }
  cmdr.head.getWorldPosition(head.c);
  // la salida: la columna camina hacia la cámara
  if (walkOut) {
    const list = [handler, sarge, cmdr];
    list.forEach((tn, i) => { const t0 = c[14] + 0.1 + 0.25 * i, z = lerp(-0.4, 2.4, lin(t, t0, c[15])), x = [-0.55, -1.35, 0.3][i];
      P(tn, { x, z, face: 0, walk: t > t0 ? 1 : 0, phase: (z + 0.4) / 0.92, look: toCam(V(x, 1.4, z)), mood: i === 1 ? 'worried' : 'neutral', squash: 1 }, t, 1 + i); });
  }
  // fila de cascos y los que salen
  row.forEach((g, i) => { const d = g.userData; g.position.y = 0.03 * Math.sin(t * 3 + d.k) - 0.25 * duck; g.rotation.z = 0.05 * Math.sin(t * 1.7 + d.k);
    if (walkOut) { const t0 = c[14] + 0.2 + 0.06 * i; const u = lin(t, t0, c[15]); g.position.z = -0.75 + 2.6 * u * (Math.abs(d.x0) < 5 ? 1 : 0.5); g.position.y = 0.04 * Math.abs(Math.sin((t - t0) * 9)) * (u > 0 ? 1 : 0); } });
  // canasta: las palomitas se van
  minis.forEach((m, i) => { const go0 = MINI_GO[i], u = lin(t, go0, go0 + 1.6);
    if (t < go0) m.set({ x: m.slot.x, y: m.slot.y + 0.02 * Math.abs(Math.sin(t * 4 + i)), z: m.slot.z, yaw: -0.4 + 0.2 * i, fold: 0.1, headTilt: 0.2 * Math.sin(t * 3 + i) });
    else m.set({ x: m.slot.x + 1.5 * u, y: m.slot.y + 4.2 * u, z: m.slot.z - 2.5 * u, pitch: 0.5, flap: 1, phase: t * 34 + i, tuck: 1 });
    m.root.visible = u < 0.98; });
  // el enemigo asoma
  peekers.forEach((e, i) => { const up = win(t, c[3] - 0.1 + 0.08 * i, c[4] + 0.3, 0.3);
    if (up < 0.01 || t >= c[13]) { hide(e); return; }
    P(e, { x: e.home.x, y: 2.0 - 1.05 + 0.75 * up, z: e.home.z, face: 0, look: V(TX, 1, 0), mood: 'angry', crouch: 0.4 }, t, 7 + i); });
}

// ---------- vuelo: posar ----------
function poseVuelo(t) {
  const on = t >= T.enem - 0.1 && t < c[10];
  rSmoke.forEach(m => { m.visible = false; });
  if (!on) { hide(...shooters); rifles.forEach(r => { r.visible = false; }); return; }
  flightPos(t, fpos);
  shooters.forEach((e, i) => {
    const aim = prog(t, T.enem + 0.1 + 0.1 * i, T.subir + 0.1);
    const x = e.home.x, z = e.home.z;
    const target = tmp.set(fpos.x, fpos.y, fpos.z);
    const dir = tmp2.copy(target).sub(V(x, 1.2, z)).normalize();
    const kick = SHOTS.reduce((a, s) => Math.max(a, t > s && t < s + 0.3 ? 1 - (t - s) / 0.3 : 0), 0) * (i === 1 ? 1 : 0.7);
    const hR = V(x + 0.15, 1.05, z + 0.25), hL = hR.clone().addScaledVector(dir, 0.35 * aim);
    P(e, { x, z, face: 0.15 * (i - 1), crouch: 0.35, look: aim > 0.5 ? target.clone() : V(x, 3, 1), handR: hR, handL: hL, wL: aim, wR: aim, lean: -0.1 * kick, ...moodAt(t, [[0, 'surprised'], [T.subir, 'angry'], [REC + 0.2, 'surprised']]) }, t, 9 + i);
    const r = rifles[i]; r.visible = aim > 0.1;
    if (r.visible) { const a = hR.clone().addScaledVector(dir, -0.15), b = hR.clone().addScaledVector(dir, 0.85 * aim); rodBetween(r, a, b);
      SHOTS.forEach((s, j) => { const u = t - s - i * 0.06; if (u < 0 || u > 0.9) return; for (let q = 0; q < 3; q++) { const m = rSmoke[(i * 3 + q) % 9]; m.visible = true; m.position.copy(b).addScaledVector(dir, 0.1 + 0.4 * u * (q + 1) * 0.5).add(tmp3.set(0, 0.15 * u * q, 0)); m.scale.setScalar(0.6 + 2.2 * u); m.material.opacity = 0.75 * (1 - u / 0.9); } }); }
  });
  // plumas al pegarle
  feathers.forEach((m, i) => { const u = t - HIT - 0.04 * (i % 3); m.visible = u > 0 && u < 1.3 && t < c[10]; if (!m.visible) return;
    const a = i / 9 * 2 * PI; m.position.set(fpos.x + Math.cos(a) * 0.6 * u + 0.15 * Math.sin(t * 8 + i), fpos.y + 0.3 + Math.sin(a) * 0.4 * u - 0.5 * u * u, fpos.z + 0.25); m.rotation.set(t * 3 + i, 0, t * 5 + i); });
}

// ---------- ruta ----------
function poseRuta(t) {
  const on = t >= c[10] - 0.1 && t < c[11];
  car.visible = on; kmSign.visible = clockSign.visible = on; belt.forEach(b => { b.g.visible = on; });
  if (!on) { hide(driver); return; }
  belt.forEach(b => { const u = (((b.x0 - VEL * t) % b.span) + b.span) % b.span; b.g.position.set(RX - b.span / 2 + u, b.y || 0, b.z); });
  kmSign.position.set(RX - 0.3 - 0.2 * (t - c[10]), 0, -0.55); kmSign.visible = t < T.veint - 0.15;
  clockSign.position.set(RX + 0.55 - 0.2 * (t - T.veint), 0, -0.55); clockSign.visible = t >= T.veint - 0.15 && t < T.rap - 0.2;
  clockSign.userData.hand.rotation.z = -t * 6;
  car.position.set(CAR.x + 0.08 * Math.sin(t * 1.1), 0.015 * Math.abs(Math.sin(t * 25)), CAR.z); carWheels.forEach(w => { w.rotation.z = -t * VEL / 0.3; });
  const surp = t > T.rap - 0.2;
  P(driver, { x: car.position.x - 0.55, y: 0.25, z: CAR.z, face: surp ? 0.9 : 0.3, crouch: 0.9, look: surp ? ph.clone() : V(RX + 3, 1.2, 0.3), handL: V(car.position.x - 0.25, 0.95, CAR.z + 0.15), handR: V(car.position.x - 0.25, 0.95, CAR.z - 0.15), ...moodAt(t, [[0, 'neutral'], [T.rap - 0.2, 'surprised'], [T.auto + 0.3, 'happy']]) }, t, 11);
  driver.head.getWorldPosition(head.d);
}

// ---------- palomar ----------
function posePalomar(t) {
  const on = t >= c[11] && t < c[13];
  paper.visible = false; homers.forEach(h => { h.root.visible = false; });
  if (!on) { hide(keeper); return; }
  const kx = LOFT.x - 1.5, kz = LOFT.z + 0.95, show = win(t, T.trae - 0.2, c[12] + 0.6, 0.2);
  const kp = { x: kx, z: kz, face: 0.35, look: ph.clone(), ...moodAt(t, [[0, 'neutral'], [T.lleg2 + 0.3, 'surprised'], [T.pecho - 0.1, 'worried'], [T.trae, 'happy']]) };
  if (t < T.trae - 0.2) { kp.handR = V(kx + 0.45, 1.25, kz + 0.2); kp.handL = V(kx + 0.4, 1.15, kz + 0.35); kp.wR = kp.wL = win(t, T.lleg2 + 0.3, T.trae, 0.25); }
  if (show > 0.01) { kp.handR = V(kx + 0.3, 1.35 + 0.45 * show, kz + 0.35); kp.wR = show; kp.y = hop(t, T.trae, 0.12); kp.look = toCam(V(kx, 1.4, kz)); }
  if (t >= c[12] + 0.4) { kp.look = V(LOFT.x, LOFT.y + 0.6, LOFT.z + 0.4); kp.handL = V(kx + 0.55, 1.45, kz + 0.1); kp.wL = win(t, c[12] + 0.5, c[13], 0.2); kp.face = 0.9; }
  P(keeper, kp, t, 6); keeper.head.getWorldPosition(head.k);
  if (show > 0.01) { keeper.hand(1, tmp); paper.visible = true; paper.position.copy(tmp).add(tmp2.set(0, 0.22, 0.04)); paper.scale.setScalar(Math.max(show, 0.01)); paper.rotation.z = 0.06 * Math.sin(t * 3); }
  homers.forEach((h, i) => { const t0 = c[12] + 0.2 + 0.55 * i, u = lin(t, t0, t0 + 1.4); if (u <= 0 || u >= 1) return;
    const hx = LOFT.x - 0.5 + 0.35 * i, hy = LOFT.y + 0.22 + (i % 2) * 0.25;
    h.set({ x: lerp(hx - 3.5 + i, hx, smooth(u)), y: lerp(hy + 2.0, hy, smooth(u)), z: lerp(1.5, LOFT.z + 0.42, smooth(u)), yaw: -0.3, pitch: 0.2, flap: 1, phase: t * 30 + i, tuck: 1 }); h.root.visible = true; });
}

// ---------- museo ----------
function poseMuseo(t) {
  const on = t >= T.aunque - 0.1 && t < c[14] || t >= c[15];
  star.root.visible = medal.visible = plate.visible = dna.visible = tube.visible = lupa.visible = doc.visible = signH.visible = signM.visible = on;
  museoSign.visible = t < VOZ - 0.05;
  if (!on) { hide(historian, visA, visB, scien); return; }
  star.set({ x: VIT.x - 0.18, y: VIT.y + 0.18, z: VIT.z, yaw: 0.45, fold: 0.15, wounded: true, headTilt: 0, sc: 1 });
  star.cap.visible = true;
  medal.visible = t >= T.cruz - 0.1; S(medal, t < c[15] ? 0 : back(lin(t, T.cruz - 0.1, T.cruz + 0.2))); medal.rotation.y = 0.2 * Math.sin(t * 2);
  drawPlate(t >= T.macho2 - 0.05 ? 'macho' : t >= T.hembra - 0.1 ? 'hembra' : '?');
  // historiador (solo durante "aunque hay historiadores que lo dudan")
  const hOn = t < c[14];
  if (hOn) {
    const hx = MX - 1.0, hz = 0.5;
    P(historian, { x: hx, z: hz, face: 0.5, look: V(hx + 0.4, 0.95, hz + 0.5), lean: 0.1, handL: V(hx + 0.35, 0.92, hz + 0.42), handR: V(hx + 0.48, 1.0 + 0.04 * Math.sin(t * 4), hz + 0.62), ...moodAt(t, [[0, 'neutral'], [T.dudan - 0.2, 'sly']]) }, t, 12);
    historian.head.getWorldPosition(head.hi);
    historian.hand(0, tmp); doc.position.copy(tmp).add(tmp2.set(0.02, 0.1, 0.03)); doc.rotation.set(-0.3, 0.4, 0);
    historian.hand(1, tmp); lupa.position.copy(tmp).add(tmp2.set(-0.05, 0.2, 0.08)); lupa.rotation.set(0, 0.4, 0.1 * Math.sin(t * 3));
  } else { hide(historian); lupa.visible = doc.visible = false; }
  // visitantes que discuten (macho / hembra)
  const arg = t >= c[16] && t < T.hasta + 0.2;
  if (arg) {
    const ax = MX - 0.5, bx = MX + 0.5, z = 0.7, s = win(t, c[16], T.hasta + 0.2, 0.25);
    P(visA, { x: ax, z, face: 0.5, look: V(MX + 0.68, 1.45, 0.7), handL: V(ax + 0.02, 1.45 + 0.55 * s, z + 0.15), wL: s, handR: talk(t, ax, z, 1, 1), wR: 0.8, y: hop(t, T.hembra, 0.12), ...moodAt(t, [[0, 'angry'], [T.hembra, 'surprised']]) }, t, 13);
    P(visB, { x: bx, z, face: -0.5, look: V(MX - 0.68, 1.45, 0.7), handR: V(bx - 0.02, 1.45 + 0.55 * s, z + 0.15), wR: s, handL: talk(t, bx, z, -1, 2), wL: 0.8, y: hop(t, T.macho, 0.12), ...moodAt(t, [[0, 'surprised'], [T.macho, 'angry']]) }, t, 14);
    visA.head.getWorldPosition(head.va); visB.head.getWorldPosition(head.vb);
    visA.hand(0, tmp); signH.position.copy(tmp).add(tmp2.set(0, 0.02, 0.05)); S(signH, s); signH.rotation.z = 0.1 * Math.sin(t * 6);
    visB.hand(1, tmp); signM.position.copy(tmp).add(tmp2.set(0, 0.02, 0.05)); S(signM, s); signM.rotation.z = -0.1 * Math.sin(t * 6 + 1);
  } else { hide(visA, visB); signH.visible = signM.visible = false; }
  // científica con el tubo y el ADN
  const sOn = t >= T.hasta - 0.1 && t < c[17] + 0.1;
  if (sOn) {
    const sx = MX + 1.0, sz = 0.55, up = back(lin(t, T.adn - 0.3, T.adn + 0.1));
    P(scien, { x: sx, z: sz, face: -0.45, look: toCam(V(sx, 1.4, sz)), handL: V(sx - 0.32, 1.15 + 0.3 * up, sz + 0.35), wL: 1, handR: talk(t, sx, sz, 1, 3), wR: 0.7, y: hop(t, T.adn, 0.1), ...moodAt(t, [[0, 'neutral'], [T.adn, 'happy']]) }, t, 15);
    scien.head.getWorldPosition(head.sc);
    scien.hand(0, tmp); tube.position.copy(tmp).add(tmp2.set(0, 0.1, 0.03)); tube.visible = true; tube.rotation.z = 0.15 * Math.sin(t * 5);
    dna.visible = true; S(dna, back(lin(t, T.adn - 0.15, T.adn + 0.2))); dna.rotation.y = t * 1.8;
  } else { hide(scien); tube.visible = dna.visible = false; }
}

// ---------- cámara ----------
const STAR = () => [VIT.x - 0.05, VIT.y + 0.5, VIT.z];
k.shots([
  // TRINCHERA: el papelito
  { t: 0, pos: [HX + 0.12, 1.3, 4.6], look: [HX + 0.12, 1.45, 0] },
  { t: T.pata - 0.15, pos: [HX + 0.62, 0.9, 2.0], look: [HX + 0.62, 0.88, 0.44] },
  { t: T.pal0 + 0.3, pos: [HX - 0.3, 1.5, 4.4], look: [HX - 0.3, 1.35, 0] },
  { t: T.quin - 0.4, pos: [TX - 9.6, 2.3, 1.7], look: [TX - 3.0, 1.3, -0.6] },
  // ARTILLERÍA propia
  { t: c[1], pos: [AX + 0.6, 1.5, 6.2], look: [AX + 0.6, 1.1, -0.6], cut: true },
  { t: T.bombas + 0.35, pos: [AX - 0.6, 1.3, 3.9], look: [AX - 0.6, 1.2, -0.6] },
  // TRINCHERA: les cae encima
  { t: T.eran - 0.25, pos: [TX - 0.4, 1.7, 5.4], look: [TX - 0.4, 1.6, 0], cut: true },
  { t: c[2] - 0.05, pos: [SX + 0.08, 1.45, 2.15], look: [SX + 0.08, 1.4, 0] },
  { t: T.pal2 - 0.55, pos: [HX + 0.45, 1.15, 1.95], look: [HX + 0.45, 1.1, 0.3] },
  // rodeados
  { t: c[3], pos: [TX + 0.2, 4.7, 3.0], look: [TX + 0.2, 2.3, -4.6] },
  { t: T.pedian - 0.25, pos: [TX + BX - 0.15, 1.35, 2.7], look: [TX + BX - 0.15, 0.95, 0.4] },
  { t: c[4], pos: [TX + BX + 0.35, 1.6, 4.4], look: [TX + BX + 0.35, 1.35, 0.2] },
  { t: T.cano - 0.2, pos: [TX - 0.1, 1.8, 6.0], look: [TX - 0.1, 1.8, -1] },
  // el mensaje
  { t: c[5], pos: [CX - 0.25, 1.15, 3.2], look: [CX - 0.25, 1.2, 0] },
  { t: T.art - 0.2, pos: [CX - 0.7, 1.2, 1.97], look: [CX - 0.68, 1.1, 0.62] },
  { t: T.amor - 0.15, pos: [CX - 0.1, 1.5, 2.1], look: [CX - 0.1, 1.45, 0] },
  { t: c[6], pos: [TX + 0.35, 1.4, 3.6], look: [TX + 0.35, 1.15, 0.2] },
  { t: T.ult + 0.05, pos: [HX + 0.62, 0.9, 2.0], look: [HX + 0.62, 0.88, 0.44] },
  { t: c[7], pos: [HX + 0.3, 1.35, 4.4], look: [HX + 0.4, 1.6, 0] },
  { t: T.enem - 0.15, pos: [HX + 0.9, 2.2, 5.0], look: [HX + 1.1, 2.7, -0.2], glide: true },
  // VUELO
  { t: T.enem - 0.1, pos: [FX + 0.2, 1.45, 6.6], look: [FX + 0.3, 2.15, 0], cut: true },
  { t: T.disp - 0.25, pos: [XH - 0.5, 2.7, 3.3], look: [XH - 0.5, 2.8, -0.2] },
  { t: T.y8, pos: [XH, 2.8, 2.9], look: [XH, 2.9, -0.2] },
  { t: HIT + 0.75, pos: [XH + 0.3, 1.5, 3.2], look: [XH + 0.3, 1.35, 0], glide: true },
  { t: c[9], pos: [XH + 0.45, 1.55, 3.1], look: [XH + 0.45, 1.5, 0.2] },
  { t: c[10] - 0.05, pos: [XH + 0.85, 2.4, 3.6], look: [XH + 0.9, 2.5, 0], glide: true },
  // RUTA
  { t: c[10], pos: [RX - 0.3, 1.5, 6.3], look: [RX - 0.3, 1.25, 0], cut: true },
  { t: T.veint - 0.15, pos: [RX + 0.3, 1.8, 4.9], look: [RX + 0.3, 1.8, -0.5] },
  { t: T.rap - 0.2, pos: [RX - 0.3, 1.35, 4.0], look: [RX - 0.3, 1.12, 0.5] },
  { t: T.auto, pos: [RX - 0.3, 1.7, 3.9], look: [RX - 0.3, 1.7, 0.8] },
  // PALOMAR
  { t: c[11], pos: [PX + 0.25, 1.85, 6.4], look: [PX + 0.25, 1.6, -0.4], cut: true },
  { t: T.pecho - 0.35, pos: [LOFT.x - 0.3, LOFT.y + 0.4, LOFT.z + 2.1], look: [LOFT.x - 0.3, LOFT.y + 0.3, LOFT.z + 0.6] },
  { t: T.trae - 0.35, pos: [LOFT.x - 1.4, 1.75, LOFT.z + 4.6], look: [LOFT.x - 1.4, 1.7, LOFT.z + 0.95] },
  { t: c[12], pos: [PX + 0.2, 2.0, 6.4], look: [PX + 0.2, 1.7, -0.6] },
  { t: T.cuartel - 0.5, pos: [LOFT.x, LOFT.y + 0.9, LOFT.z + 3.7], look: [LOFT.x, LOFT.y + 0.75, LOFT.z] },
  // TRINCHERA: para el fuego
  { t: c[13], pos: [TX + 0.0, 1.8, 6.2], look: [TX + 0.0, 1.8, -1], cut: true },
  { t: STOP + 0.2, pos: [TX - 0.2, 1.5, 4.0], look: [TX - 0.2, 1.45, 0] },
  // MUSEO: el historiador duda
  { t: T.aunque - 0.1, pos: [MX - 0.55, 1.5, 3.9], look: [MX - 0.55, 1.3, 0.4], cut: true },
  { t: T.dudan - 0.3, pos: [MX - 0.85, 1.4, 3.0], look: [MX - 0.85, 1.3, 0.5] },
  // TRINCHERA: salen 194
  { t: c[14], pos: [TX - 0.2, 1.6, 6.6], look: [TX - 0.2, 1.35, 0], cut: true },
  { t: T.ciento - 0.2, pos: [TX - 0.3, 1.5, 5.4], look: [TX - 0.3, 1.25, 1.2] },
  // MUSEO
  { t: c[15], pos: [MX, 1.55, 3.6], look: [MX, 1.3, -0.4], cut: true },
  { t: T.dise - 0.2, pos: [VIT.x + 0.05, 1.5, 1.6], look: [VIT.x + 0.05, 1.4, VIT.z] },
  { t: c[16], pos: [MX, 1.6, 6.6], look: [MX, 1.3, 0] },
  { t: T.hembra - 0.15, pos: [MX, 1.6, 6.4], look: [MX, 1.5, 0.3] },
  { t: T.hasta - 0.1, pos: [MX + 1.15, 1.5, 3.7], look: [MX + 1.2, 1.4, 0.2] },
  { t: c[17], pos: [VIT.x, 1.2, 1.9], look: [VIT.x, 1.05, VIT.z] },
  { t: T.heroina - 0.15, pos: [VIT.x - 0.2, 1.45, 1.65], look: [VIT.x - 0.2, 1.4, VIT.z] },
  { t: VOZ, pos: [VIT.x, 1.55, 3.1], look: [VIT.x, 1.5, VIT.z] },
]);

// ---------- carteles (4 grandes: cuadro 0, anclaje, 194, compartir) ----------
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: '1 PALOMA\n500 SOLDADOS', big: true, off: [540, 320], from: -0.5, to: T.pal0 + 0.3 }), 84);
tag({ text: 'Sargento', at: () => tmp3.copy(head.s).add(V(0, 0.35, 0)), off: [170, -230], from: T.sarg - 0.1, to: T.nuestra - 0.1 });
tag({ text: 'Artillería propia', at: () => V(AX - 0.75, 1.05, -0.3), off: [200, -420], from: c[1] + 0.15, to: T.eran - 0.3 });
tag({ text: 'Enemigo', at: () => V(TX + 1.5, 3.05, -4.75), off: [-120, -220], from: T.rode, to: c[4] });
tag({ text: 'Comandante', at: () => tmp3.copy(head.c).add(V(0, 0.35, 0)), off: [-170, -240], from: c[5] + 0.1, to: T.art - 0.25 });
tag({ text: 'Enemigo', at: () => V(FX - 0.25, 0.9, 0.75), off: [150, 300], from: T.enem + 0.15, to: T.y8 - 0.1 });
tag({ text: 'Palomar', at: () => V(LOFT.x + 0.5, LOFT.y + 0.6, LOFT.z + 0.4), off: [80, -330], from: c[11] + 0.3, to: T.pecho - 0.4 });
tag({ text: 'Pata vendada', at: () => tmp3.copy(hero.root.position).add(V(0.03, 0.12, 0.07)), off: [-260, 200], from: T.pecho - 0.25, to: T.trae - 0.15 });
tag({ text: 'Historiador', at: () => tmp3.copy(head.hi).add(V(0, 0.35, 0)), off: [160, -220], from: T.aunque + 0.1, to: c[14] - 0.05 });
multi(tag({ text: 'ARGONNE, FRANCIA\n1918', big: true, off: [540, 330], from: c[14] + 0.05, to: T.ciento - 0.25 }), 76);
multi(tag({ text: '194\nSALIERON', big: true, off: [540, 330], from: T.ciento - 0.1, to: c[15] - 0.05 }), 84);
tag({ text: 'Cruz de Guerra', at: () => medal.position, off: [-40, -400], from: T.cruz + 0.15, to: c[16] - 0.1 });
tag({ text: 'Prueba de ADN', at: () => dna.position, off: [-140, -330], from: T.adn + 0.1, to: c[17] - 0.05 });
multi(tag({ text: 'MANDÁSELO A ALGUIEN\nQUE NUNCA\nSE RINDE', big: true, off: [540, 360], from: VOZ + 0.05, to: END + 1 }), 70);

// ---------- sonidos ----------
for (const b of BOOMS) if (b.t0 >= 0 && b.t0 < STOP && (inTR(b.t0) || b.near)) sfx(b.t0, b.near ? 'boom' : 'thud', b.near ? 0.5 : 0.28);
sfx(0.0, 'boom', 0.4);
for (const fs of GUN_FIRE) for (const f of fs) if (f > c[1] - 0.05) sfx(f, 'boom', 0.45);
sfx(T.nuestra - 0.05, 'pop', 0.4);
MINI_GO.forEach(m => sfx(m, 'puff', 0.4));
sfx(T.escr + 0.1, 'tap', 0.5); sfx(T.art, 'tap', 0.5);
sfx(RELEASE, 'whoosh', 0.8);
SHOTS.forEach(s => sfx(s, 'tap', 0.7));
sfx(T.y8, 'riser_to', 1); sfx(HIT, 'puff', 0.8); sfx(HIT + 0.9, 'thud', 0.5);
sfx(REC, 'whoosh', 0.9);
sfx(c[10] + 0.05, 'roll', 0.5);
sfx(T.lleg2 + 0.35, 'tap', 0.7);
sfx(T.trae, 'pop', 0.6);
sfx(STOP + 0.35, 'pop', 0.5);
sfx(T.cruz - 0.05, 'clang', 0.5);
sfx(T.adn - 0.1, 'pop', 0.6);
sfx(T.macho2 - 0.05, 'boom', 0.45);
sfx(VOZ + 0.05, 'pop', 0.6);

// ---------- cuadro ----------
k.follow(t => t < T.enem - 0.1 ? (t < c[1] || t >= c[3] ? ph : head.s) : t < c[11] ? ph : t < c[13] ? head.k : head.h);
k.run(t => {
  poseHero(t); poseTrench(t); poseBooms(t); poseArt(t); poseVuelo(t); poseRuta(t); posePalomar(t); poseMuseo(t);
  shell.visible = false;
  // signos
  k.glyphAt(qMark, ph, 0.22, 0.28, t >= c[2] && t < c[3] ? popIn(t, T.pal2 - 0.2, c[3]) : 0, 0.15 * Math.sin(t * 5));
  k.glyphAt(bang, head.s, 0.42, 0.25, t >= c[1] && t < c[2] && inTR(t) ? popIn(t, T.propio - 0.1, c[2]) : 0, 0.1 * Math.sin(t * 7));
  k.glyphAt(bang2, head.d, 0.42, 0.22, t >= c[10] && t < c[11] ? popIn(t, T.rap - 0.1, c[11]) : 0, 0.1 * Math.sin(t * 7));
  k.glyphAt(qMark2, head.hi, 0.42, 0.22, t >= T.aunque && t < c[14] ? popIn(t, T.dudan - 0.3, c[14]) : 0, 0.12 * Math.sin(t * 5));
  // destellos en la vitrina (medalla y remate)
  const spOn = t >= c[15] ? Math.max(popIn(t, T.cruz, c[16]), popIn(t, T.macho2, END + 2)) : 0;
  sparks.forEach((m, i) => k.glyphAt(m, tmp.set(VIT.x, VIT.y + 0.55, VIT.z + 0.4), [-0.5, 0.5, -0.42, 0.45][i], [0.35, 0.3, -0.2, -0.25][i], spOn * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.7)), t * 1.5 + i));
  // gotas de sudor del comandante mientras escribe
  sweat.forEach((m, i) => { const on = t > T.art && t < T.atan && inTR(t), u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(head.c.x + s * (0.3 + 0.2 * u), head.c.y + 0.15 + 0.25 * u - 0.5 * u * u, head.c.z + 0.3); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  // líneas de velocidad: la paloma que se recupera y en la ruta
  const sl = (t > REC && t < c[10]) || (t >= c[10] && t < c[11]);
  speed.forEach((m, i) => { m.visible = sl; if (!sl) return; m.position.set(hero.root.position.x - 0.7 - 0.15 * ((i * 3) % 5) + 0.2 * Math.sin(t * 40 + i), hero.root.position.y + 0.05 + (i - 2.5) * 0.12, hero.root.position.z + 0.1); m.rotation.z = t < c[10] ? 0.5 : 0; m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); });
  // polvo: al soltarla y al aterrizar
  if (inTR(t)) dustR(t, T.eran + 0.1, TX + 0.2, 0.2, 1, 0.3);
  if (t >= c[11] && t < c[13]) dustL(t, T.lleg2 + 0.35, LOFT.x - 0.4, LOFT.z + 0.62, -1, LOFT.y + 0.05);
});
