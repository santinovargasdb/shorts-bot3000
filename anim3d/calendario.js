// Episodio: los 11 días que Gran Bretaña borró del calendario (1752). Decorados uno al lado del otro en x:
// CUARTO (0: la cama, el calendario de pared que suelta hojas), CALLE (40: el vecino, la multitud de los
// carteles; detrás de la calle, en z = FZ, el marco dorado y la galería: la calle era un cuadro),
// PARLAMENTO (80: el lord del martillo, el calendario de septiembre tachado y la mesa con el mapa de Europa),
// OBSERVATORIO (120: el reloj de los 11 minutos, las dos tiras, el reloj de péndulo, la torre de minutos y
// la grilla de marzo) y OFICINA (160: el recaudador y el año fiscal).
// Bandos: el protagonista de celeste (camisón y gorro de dormir), el vecino de rojo, la autoridad de negro con
// peluca blanca, los historiadores de verde, el astrónomo de violeta, el recaudador de gris.
// Tiempos de out/calendario/timing.json (python -m anim3d.narrar calendario).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, windowPic, lamp } from '/lib/decor.js';

const k = await setup('calendario', { sky: [[0, '#5fb0ea'], [0.55, '#bfe6f7'], [1, '#fdf3d6']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const BX = 0, SX = 40, PX = 80, OX = 120, TX = 160;
const FZ = 6.2, GY = -2.2;                                   // marco del cuadro (plano z) y piso de la galería
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const smooth = u => u * u * (3 - 2 * u);
const hide = (...ts) => ts.forEach(t => { t.root.visible = false; });
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk * 0.7), squash: breathe(t, kk), ...p }, t, kk)); };
const toCam = (v, d = 2.6) => V(v.x, v.y, v.z + d);
const inR = (t, a, b) => t >= a && t < b;

// ---------- tiempos ----------
const septT = at('septiembre', 0), despT = at('desperto', 0), juevT = at('jueves', 0), catT = at('catorce', 0);
const durmT = at('durmio', c[1]), once1T = at('once', c[1]), desapT = at('desaparecieron', c[1]);
const vecT = at('vecino', c[2]), creerT = at('creer', c[2]), devT = at('devuelve', c[2]);
const roboT = at('robo', c[3]), leyT = at('ley', c[3]), borroT = at('borro', c[3]), granT = at('gran', c[3]), colT = at('colonias', c[3]);
const euroT = at('europa', c[4]), saltoT = at('salto', c[4]), cientoT = at('ciento', c[4]);
const calleT = at('calle', c[5]), gritT = at('gritando', c[5]), devuT = at('devuelvannos', c[5]);
const histT = at('historiadores', c[6]), regT = at('registro', c[6]), distT = at('disturbios', c[6]);
const gritoT = at('grito', c[7]), cartelT = at('cartel', c[7]), cuadroT = at('cuadro', c[7]), eleccT = at('elecciones', c[7]);
const motT = at('motivo', c[8]), chicoT = at('chico', c[8]), minT = at('minutos', c[8]), once8T = at('once', c[8]);
const julT = at('juliano', c[9]), largoT = at('largo', c[9]), estT = at('estaciones', c[9]);
const relojT = at('reloj', c[10]), atrasT = at('atrasa', c[10]), finalT = at('final', c[10]), cualqT = at('cualquier', c[10]);
const sigloT = at('siglo', c[11]), hicT = at('hicieron', c[11]), dias11T = at('dias', c[11]);
const primT = at('primavera', c[12]), antesT = at('antes', c[12]), pascT = at('pascua', c[12]), corrT = at('corriendo', c[12]);
const notaT = at('nota', c[13]), fiscT = at('fiscal', c[13]), seisT = at('seis', c[13]), abrilT = at('abril', c[13]);
const veintT = at('veinticinco', c[14]), marzoT = at('marzo', c[14]), corr2T = at('corrieron', c[14]), impT = at('impuestos', c[14]);
const nocheT = at('noche', c[15]), once15T = at('once', c[15]), menosT = at('menos', c[15]);

// ---------- piezas propias ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Hoja/cartón con varias líneas de texto, con borde. lines: [[texto, tamaño relativo, color?], ...] */
function card(lines, w, h, { bg = '#fbf6e6', fg = '#1e1428', border = '#1e1428', draw = null, side = THREE.DoubleSide } = {}) {
  const W = 512, H = Math.round(512 * h / w);
  const t = cvTex(W, H, (g) => {
    g.fillStyle = border; g.fillRect(0, 0, W, H); g.fillStyle = bg; g.fillRect(10, 10, W - 20, H - 20);
    if (draw) draw(g, W, H);
    let y = H * 0.12; const tot = lines.reduce((a, l) => a + l[1], 0);
    for (const [txt, sz, col] of lines) {
      const size = Math.min(H * 0.8 * sz / tot, (W - 50) / Math.max(txt.length * 0.62, 1));
      let sz2 = size; g.font = `800 ${sz2}px Montserrat`; const mw = g.measureText(txt).width; if (mw > W - 56) { sz2 *= (W - 56) / mw; g.font = `800 ${sz2}px Montserrat`; }
      g.fillStyle = col || fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      y += H * 0.76 * sz / tot / 2; g.fillText(txt, W / 2, y); y += H * 0.76 * sz / tot / 2;
    }
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, side }));
}
function backdrop(x, stops, { sun = null, stars = false, w = 70, h = 34, z = -18, y = 10 } = {}) {
  return picture(scene, w, h, x, y, z, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (stars) { g.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 70; i++) g.fillRect((i * 137.5) % W, (i * 89.3) % (H * 0.5), 2.5, 2.5); }
    if (sun) { const [sx, sy, r, col] = sun; g.fillStyle = col; g.beginPath(); g.arc(sx * W, sy * H, r * W, 0, 7); g.fill(); }
  }, 512);
}
function addNightcap(tn) {
  const g = new THREE.Group(); g.position.set(0, 0.2, -0.02); g.rotation.z = 0.5; tn.head.add(g);
  const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.62, 22), flat(0x7cc4f0)), 0.014); cone.position.y = 0.24; g.add(cone);
  const band = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.05, 8, 24), flat(0xffffff)), 0.01); band.rotation.x = PI / 2; band.position.y = -0.04; g.add(band);
  const pom = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), flat(0xffffff)), 0.01); pom.position.y = 0.57; g.add(pom);
  return g;
}
function addWig(tn, color = 0xf4f1e8) {
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), flat(color)), 0.01); m.position.set(s * 0.29, 0.02 - i * 0.12, -0.06 - i * 0.02); tn.head.add(m);
  }
  const top = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.315, 22, 12, 0, PI * 2, 0, 1.25), flat(color)), 0.012); top.rotation.x = -0.25; tn.head.add(top);
}
function addRobe(tn, color, trim = 0xffffff) {
  const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.4, 0.62, 24), flat(color)), 0.02); d.position.y = 0.38; tn.root.add(d);
  const bib = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.12), basic(trim)); bib.position.set(0, 1.03, 0.2); tn.root.children[0].add(bib);
  return d;
}
function addGlasses(tn) {
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 18), INK); r.position.set(s * 0.118, 0.01, 0.3); tn.head.add(r); }
}
const SKY = 0x9fd0ea, RED = 0xc8443a, BLACK = 0x2b2f3a, WIG = 0xf4f1e8, GREEN = 0x2f7a55, VIOLET = 0x7a4fa0, GREY = 0x7d8577;

// ---------- signos y partículas ----------
const qMark = k.glyph('?', '#ffd23a', 0.5), qMark2 = k.glyph('?', '#ffd23a', 0.45), bang = k.glyph('!', '#ffd23a', 0.55), bang2 = k.glyph('!', '#ffd23a', 0.5);
const zz = [0, 1, 2].map(() => k.glyph('Z', '#ffffff', 0.3));
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.28));
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(6), puffD = k.puffs(5), puffE = k.puffs(5);

// =====================================================================================
// CUARTO (x = 0)
// =====================================================================================
surface(scene, tex.stripes({ a: '#cfe0f2', b: '#bcd2ea', dot: '#9fbcdd', n: 6 }, 10, 3), 24, 8, BX, 4, -2.0);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527', n: 6 }, 8, 6), 24, 14, BX, 0.001, 3, true);
k.plane(scene, INK, 24, 0.06, BX, 0.03, -1.99); k.plane(scene, 0x8a5527, 24, 0.3, BX, 0.15, -1.995);
// la cama
block(scene, 0x7a4b2a, -1.35, 0.95, 0.12, 0.45, -1.9, -0.9, 0.016);
block(scene, 0x5f3a20, -1.5, -1.32, 0, 1.25, -1.95, -0.85, 0.016);
block(scene, 0x5f3a20, 0.92, 1.08, 0, 0.8, -1.95, -0.85, 0.016);
for (const x of [-1.3, 0.85]) for (const z of [-0.95]) block(scene, 0x5f3a20, x, x + 0.08, 0, 0.14, z, z + 0.06, 0.01);
block(scene, 0xf4f1e8, -1.32, 0.9, 0.45, 0.6, -1.88, -0.92, 0.012);
block(scene, 0xffffff, -1.28, -0.82, 0.6, 0.76, -1.72, -1.08, 0.012);
const blanket = new THREE.Group(); scene.add(blanket);
block(blanket, 0x3b6fb0, -0.42, 0.94, 0.6, 0.86, -1.94, -0.86, 0.014);
block(blanket, 0xffffff, -0.48, -0.36, 0.6, 0.88, -1.95, -0.85, 0.01);
for (const x of [-0.05, 0.35, 0.7]) block(blanket, 0x2f5a94, x, x + 0.06, 0.861, 0.865, -1.94, -0.86, 0.004);
// mesita con vela
block(scene, 0x7a4b2a, -2.1, -1.6, 0, 0.7, -1.9, -1.4, 0.016);
const candle = new THREE.Group(); candle.position.set(-1.85, 0.7, -1.62); scene.add(candle);
{ const cnd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 14), flat(0xfff6dc)), 0.008); cnd.position.y = 0.13; candle.add(cnd);
  const pl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 18), flat(0xd9a441)), 0.008); candle.add(pl); }
const flame = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), basic(0xffc94a)); flame.scale.set(1, 1.7, 1); flame.position.set(-1.85, 1.03, -1.62); scene.add(flame);
// ventana: de noche y de día
const winN = windowPic(scene, 0.95, 1.05, BX + 0.95, 2.0, -1.97, { sky: '#1b2140', curtain: '#a83246' });
const winD = windowPic(scene, 0.95, 1.05, BX + 0.95, 2.0, -1.975, { sky: '#8fd0f5', curtain: '#a83246' });
const moon = new THREE.Mesh(new THREE.CircleGeometry(0.09, 18), basic(0xfff3c4)); moon.position.set(BX + 0.75, 2.3, -1.955); scene.add(moon);
const sunW = new THREE.Mesh(new THREE.CircleGeometry(0.12, 18), basic(0xfff3a0)); sunW.position.set(BX + 1.1, 1.65, -1.96); scene.add(sunW);
// el calendario de pared
const CAL = V(BX - 0.75, 1.98, -1.94);
block(scene, 0x5a3a22, CAL.x - 0.38, CAL.x + 0.38, CAL.y - 0.46, CAL.y + 0.5, -1.99, -1.96, 0.012);
{ const hd = card([['SEPTIEMBRE', 1, '#ffffff'], ['1752', 0.7, '#ffd23a']], 0.7, 0.22, { bg: '#c8443a' }); hd.position.set(CAL.x, CAL.y + 0.36, -1.955); scene.add(hd);
  const nail = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), INK); nail.position.set(CAL.x, CAL.y + 0.52, -1.95); scene.add(nail); }
const dayPage = (n, wd) => card([[wd, 0.42, '#c8443a'], [String(n), 1.6]], 0.62, 0.66, { bg: '#fbf6e6' });
const WD = ['MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO', 'DOMINGO', 'LUNES'];
const PAGES = Array.from({ length: 11 }, (_, i) => { const n = 3 + i, m = dayPage(n, WD[(n - 1) % 7]); scene.add(m); return m; });   // 1-sep-1752 fue martes
const page14 = dayPage(14, 'JUEVES'); page14.position.set(CAL.x, CAL.y - 0.1, -1.952); scene.add(page14);
const PAGE_HOME = i => V(CAL.x, CAL.y - 0.1, -1.95 + (11 - i) * 0.0015);
const LAND = Array.from({ length: 11 }, (_, i) => V(BX - 1.0 + (i * 0.37) % 2.0 + 0.1 * Math.sin(i * 3), 0.012 + i * 0.0006, -0.75 + ((i * 0.53) % 1.3)));
const T1 = i => -0.25 + i * 0.3;                              // primera tanda: en el cuadro 0 ya vuela una hoja
const T2 = i => once15T - 0.4 + i * 0.22;                     // el loop del final
// el protagonista: acostado (dentro de un grupo) y parado
const sleepG = new THREE.Group(); scene.add(sleepG);
const sleeper = makeToon({ shirt: SKY, hair: 0x6b3a22, detail: ['collar', 'buttons'], trim: 0xffffff }); sleepG.add(sleeper.root); addNightcap(sleeper);
const hero = makeToon({ shirt: SKY, hair: 0x6b3a22, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(hero.root);
const heroCap = addNightcap(hero);
addRobe(hero, SKY, 0xffffff);
const fan = new THREE.Group(); scene.add(fan);                // las hojas juntadas en la mano
[[7, -0.35], [3, 0], [13, 0.35]].forEach(([n, r]) => { const m = dayPage(n, WD[(n - 1) % 7]); m.scale.setScalar(0.45); m.rotation.z = r; m.position.set(r * 0.25, 0.1, 0.002 * (r + 1)); fan.add(m); });

// =====================================================================================
// CALLE (x = 40) + GALERÍA (z = FZ)
// =====================================================================================
backdrop(SX, [[0, '#7fb3e0'], [0.6, '#d8ecf4'], [1, '#fdf3d6']], { sun: [0.75, 0.3, 0.03, '#fff2c2'] });
surface(scene, tex.cobble({ base: '#d8cfb6', line: '#b3a88a', rows: 8, cols: 6 }, 10, 6), 30, 10.0, SX, 0.001, 1.1, true);
facade(scene, SX - 7, SX - 1.2, 5.2, -3.0, { wall: '#c98a6a', roof: '#5a5f78', shutter: '#3f6e4f', awning: '#3b6fb0', seed: 2 });
facade(scene, SX - 1.2, SX + 3.4, 4.6, -3.2, { wall: '#e8d6b0', roof: '#6d7890', shutter: '#7a4b2a', awning: '#c8443a', seed: 5 });
facade(scene, SX + 3.4, SX + 8, 5.4, -3.0, { wall: '#b9785a', roof: '#5a5f78', shutter: '#2f4a8a', awning: '#d9a441', seed: 8 });
for (const x of [-2.4, 2.6]) lamp(scene, SX + x, -1.6);
k.tree(SX - 3.6, -2.2, { h: 2.4 }); k.tree(SX + 3.9, -2.3, { h: 2.2 });
for (const [x, y, s] of [[-2.4, 6.6, 0.9], [2.2, 7.4, 0.7]]) k.cloud(SX + x, y, -12, s);
k.birds([[SX, 5.6, 0], [SX, 6.2, 7]], -10);
// la bandera de las elecciones cruzando la calle
const banner = card([['¡ELECCIONES!', 1, '#ffffff']], 1.3, 0.34, { bg: '#2f4a8a' }); banner.position.set(SX + 0.3, 4.6, -2.0); scene.add(banner);
for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.6, 4), INK); r.rotation.z = PI / 2 + s * 0.06; r.position.set(SX + 0.3 + s * 1.45, 4.7, -2.0); scene.add(r); }
const neighbor = makeToon({ shirt: RED, hair: 0x2b2118, mustache: true, hat: { type: 'bowler', color: 0x3a2418 }, detail: ['buttons', 'belt'], trim: 0x8f2433 }); scene.add(neighbor.root);
const crowd = [
  makeToon({ shirt: 0xd9a441, hair: 0x4a3222, hat: { type: 'boater', color: 0xd9c089, band: 0xc8443a }, detail: ['stripes'] }),
  makeToon({ shirt: 0x6fbf8f, hair: 0xb07a44, detail: ['apron'], trim: 0xffffff }),
  makeToon({ shirt: 0x8a6f55, hair: 0x2b2118, mustache: true, hat: { type: 'fedora', color: 0x4a3a2a }, detail: ['buttons'] }),
  makeToon({ shirt: 0xe07a5f, hair: 0x6b3a22, detail: ['collar'], trim: 0xffffff }),
];
crowd.forEach(p => scene.add(p.root));
const CROWD = [[-1.5, -0.9], [1.45, -0.85], [-0.85, -1.5], [0.8, -1.55]];
const placard = (lines, w = 1.15, h = 0.62) => { const g = new THREE.Group(); scene.add(g); const m = card(lines, w, h, { bg: '#fbf6e6' }); m.position.y = 0.95; g.add(m); block(g, 0x7a4b2a, -0.025, 0.025, 0, 0.66, -0.02, 0.0, 0.006); return g; };
const PLAC = [
  placard([['¡DEVUÉLVANNOS', 1, '#c8443a'], ['NUESTROS 11 DÍAS!', 1]], 1.3, 0.6),
  placard([['¡11 DÍAS!', 1, '#c8443a']], 0.8, 0.36),
  placard([['¡LADRONES!', 1]], 0.85, 0.34),
];
// la galería: el marco dorado, la pared con el agujero del cuadro y el piso
const OW = 4.2, OH = 5.2, OY = 2.35;                       // abertura del cuadro
{ const wallTex = () => tex.stripes({ a: '#8a3a3a', b: '#7d3434', dot: '#6a2c2c', n: 6 }, 6, 3);
  const y0 = OY - OH / 2, y1 = OY + OH / 2, x0 = SX - OW / 2, x1 = SX + OW / 2;
  const wall = (cx, cy, w, h) => surface(scene, wallTex(), w, h, cx, cy, FZ);
  wall(SX - 9 - OW / 4, 3.4, 18 - OW / 2, 14); wall(SX + 9 + OW / 4, 3.4, 18 - OW / 2, 14);
  wall(SX, (y1 + 10.4) / 2, OW + 0.02, 10.4 - y1); wall(SX, (GY + y0) / 2, OW + 0.02, y0 - GY);
  const GOLD = 0xd9a441, B = 0.34;
  block(scene, GOLD, x0 - B, x1 + B, y1, y1 + B, FZ, FZ + 0.22, 0.02); block(scene, GOLD, x0 - B, x1 + B, y0 - B, y0, FZ, FZ + 0.22, 0.02);
  block(scene, GOLD, x0 - B, x0, y0, y1, FZ, FZ + 0.22, 0.02); block(scene, GOLD, x1, x1 + B, y0, y1, FZ, FZ + 0.22, 0.02);
  block(scene, 0xb07a2a, x0 - 0.06, x1 + 0.06, y1 - 0.06, y1, FZ + 0.05, FZ + 0.12, 0.008); block(scene, 0xb07a2a, x0 - 0.06, x1 + 0.06, y0, y0 + 0.06, FZ + 0.05, FZ + 0.12, 0.008);
  surface(scene, tex.planks({ base: '#9c6a3c', line: '#6f4626', n: 8 }, 6, 6), 30, 16, SX, GY + 0.001, FZ + 8, true);
  k.plane(scene, INK, 30, 0.05, SX, GY + 0.03, FZ + 0.01);
  const plaque = card([['SÁTIRA ELECTORAL', 1], ['HACIA 1755', 0.8, '#5a3a22']], 1.1, 0.4, { bg: '#f3e3b8' }); plaque.position.set(SX, y0 - 0.65, FZ + 0.02); scene.add(plaque);
  for (const s of [-1, 1]) { block(scene, 0xd9a441, SX + s * 3.4 - 0.05, SX + s * 3.4 + 0.05, GY, GY + 1.0, FZ + 1.0, FZ + 1.1, 0.008); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.0, 6), basic(0xc8443a)); r.rotation.z = PI / 2; r.position.set(SX + s * 3.4 - s * 1.0, GY + 0.9, FZ + 1.05); scene.add(r); }
}
const historians = [0, 1].map(i => { const h = makeToon({ shirt: GREEN, hair: [0x9aa0a8, 0x4a3222][i], mustache: i === 0, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 }); addGlasses(h); scene.add(h.root); return h; });
const folder = card([['REGISTROS', 0.7, '#5a3a22'], ['0', 1.6, '#c8443a']], 0.5, 0.46, { bg: '#f3e3b8' }); scene.add(folder); folder.userData.s0 = 1;
const loupe = new THREE.Group(); scene.add(loupe);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 24), flat(0xd9a441)), 0.008); loupe.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.13, 22), new THREE.MeshBasicMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.45 })); loupe.add(glass);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8), flat(0x5a3a22)), 0.006); hd.position.y = -0.24; loupe.add(hd); }

// =====================================================================================
// PARLAMENTO (x = 80)
// =====================================================================================
surface(scene, tex.planks({ base: '#8a5a33', line: '#5f3a20', n: 8 }, 8, 2), 26, 9, PX, 4.5, -2.6);
surface(scene, tex.tiles({ base: '#3f7a55', line: '#2f5f42', n: 4 }, 10, 8), 26, 14, PX, 0.001, 3, true);
k.plane(scene, INK, 26, 0.06, PX, 0.03, -2.59);
for (const x of [-3.6, -1.8, 1.8, 3.6]) { block(scene, 0x6f4626, PX + x - 0.12, PX + x + 0.12, 0, 4.2, -2.58, -2.4, 0.016); }
{ const crest = card([['ORDEN', 1, '#ffd23a']], 0.9, 0.3, { bg: '#2f4a8a' }); crest.position.set(PX, 3.3, -2.55); scene.add(crest); }
// el sillón del presidente y el escritorio
block(scene, 0x5f3a20, PX - 0.95, PX + 0.05, 0, 0.82, -0.35, 0.25, 0.016);
block(scene, 0x7a4b2a, PX - 1.0, PX + 0.1, 0.82, 0.88, -0.4, 0.3, 0.012);
const gavel = new THREE.Group(); scene.add(gavel);
{ const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 12), flat(0x6b3a22)), 0.008); hd.rotation.z = PI / 2; gavel.add(hd);
  const hn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 8), flat(0x8a5a33)), 0.006); hn.position.y = -0.16; gavel.add(hn); }
// bancas verdes con lores
for (const s of [-1, 1]) for (let r = 0; r < 2; r++) block(scene, 0x2f7a55, PX + s * 2.0 - 0.9, PX + s * 2.0 + 0.9, 0, 0.45 + r * 0.25, -1.6 - r * 0.6, -1.1 - r * 0.6, 0.014);
const lord = makeToon({ shirt: BLACK, hair: WIG, detail: ['collar'], trim: 0xffffff }); addWig(lord); addRobe(lord, BLACK); scene.add(lord.root);
const lords = [0, 1, 2].map(i => { const l = makeToon({ shirt: [0x3a3f4d, 0x2b2f3a, 0x4a3a52][i], hair: WIG, detail: ['collar'], trim: 0xffffff }); addWig(l); scene.add(l.root); return l; });
const LORDS = [[-3.4, -0.6], [2.2, -0.5], [3.0, -0.95]];
// el calendario de septiembre de 1752 en un atril
const EASEL = V(PX + 0.8, 1.55, -0.9), GW = 1.5, GH = 1.25;
block(scene, 0x7a4b2a, EASEL.x - 0.04, EASEL.x + 0.04, 0, EASEL.y - GH / 2, EASEL.z - 0.05, EASEL.z, 0.008);
for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.6, 6), flat(0x7a4b2a)); l.position.set(EASEL.x + s * 0.5, 0.72, EASEL.z + 0.05); l.rotation.z = s * 0.2; scene.add(l); }
const SEPT = (() => {                                       // grilla: el 1 cae martes (columna 1); L M M J V S D
  const cells = {};
  const pic = picture(scene, GW, GH, EASEL.x, EASEL.y, EASEL.z + 0.02, (g, W, H) => {
    g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8443a'; g.fillRect(0, 0, W, H * 0.2);
    g.font = '800 64px Montserrat'; g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SEPTIEMBRE 1752', W / 2, H * 0.1);
    const cw = W / 7, ch = (H * 0.8) / 5;
    g.font = '800 44px Montserrat'; g.fillStyle = '#1e1428';
    for (let d = 1; d <= 30; d++) { const idx = d, col = idx % 7, row = Math.floor(idx / 7); g.fillText(String(d), col * cw + cw / 2, H * 0.2 + row * ch + ch / 2); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 3; for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(i * cw, H * 0.2); g.lineTo(i * cw, H); g.stroke(); } for (let j = 0; j < 5; j++) { g.beginPath(); g.moveTo(0, H * 0.2 + j * ch); g.lineTo(W, H * 0.2 + j * ch); g.stroke(); }
    g.lineWidth = 14; g.strokeRect(0, 0, W, H);
  }, 768);
  for (let d = 1; d <= 30; d++) { const col = d % 7, row = Math.floor(d / 7); cells[d] = V(EASEL.x - GW / 2 + (col + 0.5) * GW / 7, EASEL.y + GH / 2 - GH * 0.2 - (row + 0.5) * (GH * 0.8 / 5), EASEL.z + 0.03); }
  return { pic, cells };
})();
const crosses = Array.from({ length: 11 }, (_, i) => { const g = new THREE.Group(); scene.add(g); for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.035), basic(0xd63c3c)); b.rotation.z = s * 0.75; g.add(b); } g.position.copy(SEPT.cells[3 + i]); g.position.z += 0.005; return g; });
const XT = i => borroT + i * 0.1;
// la mesa con el mapa de Europa (adelante a la izquierda)
const MAPC = V(PX - 2.05, 0.88, 0.9), MAPW = 1.25, MAPH = 1.5;
block(scene, 0x7a4b2a, MAPC.x - MAPW / 2 - 0.08, MAPC.x + MAPW / 2 + 0.08, 0.8, 0.88, MAPC.z - MAPH / 2 - 0.08, MAPC.z + MAPH / 2 + 0.08, 0.014);
for (const dx of [-1, 1]) for (const dz of [-1, 1]) block(scene, 0x5f3a20, MAPC.x + dx * (MAPW / 2 - 0.02) - 0.04, MAPC.x + dx * (MAPW / 2 - 0.02) + 0.04, 0, 0.8, MAPC.z + dz * (MAPH / 2 - 0.02) - 0.04, MAPC.z + dz * (MAPH / 2 - 0.02) + 0.04, 0.008);
const mapPic = picture(scene, MAPW, MAPH, MAPC.x, MAPC.y + 0.005, MAPC.z, (g, W, H) => {
  g.fillStyle = '#7fbde0'; g.fillRect(0, 0, W, H);
  const land = (pts, col = '#ead6a4') => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H)); g.closePath(); g.fill(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 5; g.stroke(); };
  land([[0.12, 0.05], [0.24, 0.08], [0.27, 0.22], [0.25, 0.36], [0.16, 0.38], [0.18, 0.26], [0.1, 0.18]], '#f3c9a0');     // Gran Bretaña
  land([[0.04, 0.16], [0.09, 0.14], [0.1, 0.26], [0.04, 0.27]], '#f3c9a0');                                                 // Irlanda
  land([[0.3, 0.42], [0.46, 0.36], [0.56, 0.4], [0.55, 0.58], [0.44, 0.66], [0.32, 0.6], [0.28, 0.5]]);                     // Francia
  land([[0.1, 0.66], [0.32, 0.62], [0.42, 0.7], [0.36, 0.9], [0.16, 0.92], [0.1, 0.8]]);                                     // España
  land([[0.04, 0.68], [0.1, 0.66], [0.1, 0.86], [0.04, 0.86]], '#e9c98a');                                                   // Portugal
  land([[0.56, 0.52], [0.62, 0.5], [0.7, 0.66], [0.78, 0.82], [0.74, 0.86], [0.66, 0.72], [0.58, 0.62]]);                   // Italia
  land([[0.56, 0.18], [0.66, 0.12], [0.9, 0.16], [0.94, 0.32], [0.86, 0.42], [0.62, 0.4], [0.56, 0.3]], '#e9c98a');          // Polonia
  land([[0.56, 0.3], [0.62, 0.4], [0.62, 0.5], [0.56, 0.52], [0.46, 0.36], [0.5, 0.3]], '#dcc69a');                          // centro
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5a3a22';
  g.font = '800 54px Montserrat'; g.fillText('G. BRETAÑA', W * 0.2, H * 0.44);
  g.font = '800 58px Montserrat'; g.fillText('FRANCIA', W * 0.43, H * 0.52); g.fillText('ESPAÑA', W * 0.25, H * 0.8); g.fillText('ITALIA', W * 0.7, H * 0.93); g.fillText('POLONIA', W * 0.76, H * 0.28);
  g.strokeStyle = '#5a3a22'; g.lineWidth = 16; g.strokeRect(0, 0, W, H);
}, 1024);
mapPic.rotation.x = -PI / 2;
const mp = (u, v, out = V(0, 0, 0)) => out.set(MAPC.x - MAPW / 2 + u * MAPW, MAPC.y + 0.01, MAPC.z - MAPH / 2 + v * MAPH);
const FLAGS = [[0.25, 0.74, 0x2f7a55], [0.07, 0.75, 0x2f7a55], [0.43, 0.46, 0x2f7a55], [0.68, 0.68, 0x2f7a55], [0.76, 0.22, 0x2f7a55]].map(([u, v, col], i) => {
  const g = new THREE.Group(); scene.add(g); mp(u, v, g.position);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), INK); pole.position.y = 0.15; g.add(pole);
  const f = card([['1582', 1, '#ffffff']], 0.2, 0.11, { bg: '#2f7a55' }); f.position.set(0.1, 0.25, 0); g.add(f);
  return g;
});
const FLAG_T = i => euroT - 0.1 + i * 0.22;
const ukFlag = (() => { const g = new THREE.Group(); scene.add(g); mp(0.19, 0.2, g.position); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), INK); pole.position.y = 0.15; g.add(pole);
  const f = card([['?', 1, '#ffffff']], 0.14, 0.11, { bg: '#c8443a' }); f.position.set(0.07, 0.25, 0); g.add(f); return g; })();

// =====================================================================================
// OBSERVATORIO (x = 120)
// =====================================================================================
surface(scene, tex.bricks({ base: '#5d5f8a', mortar: '#4a4c72', rows: 9, cols: 4 }, 12, 3), 30, 10, OX + 8, 5, -2.0);
surface(scene, tex.planks({ base: '#7a5a3a', line: '#55391f', n: 6 }, 10, 6), 30, 14, OX + 8, 0.001, 3, true);
k.plane(scene, INK, 30, 0.06, OX + 8, 0.03, -1.99);
// ventanal con estrellas y telescopio
picture(scene, 1.4, 1.8, OX - 1.3, 2.3, -1.98, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141a3a'); gr.addColorStop(1, '#3a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) g.fillRect((i * 53.7) % W, (i * 31.3) % H, 3, 3); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(W * 0.7, H * 0.25, 26, 0, 7); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); });
const scope = new THREE.Group(); scope.position.set(OX - 1.3, 0, -1.0); scene.add(scope);
{ for (const a of [-0.5, 0.6, 2.4]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6), INK); l.position.set(0.18 * Math.sin(a), 0.56, 0.18 * Math.cos(a)); l.rotation.set(0.25 * Math.cos(a), 0, -0.25 * Math.sin(a)); scope.add(l); }
  const tube = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1.3, 16), flat(0xd9a441)), 0.012); tube.position.set(0.1, 1.35, 0); tube.rotation.z = -1.0; scope.add(tube); }
// el reloj gigante con la cuña de 11 minutos
const CLK = V(OX + 0.75, 1.85, -1.2);
block(scene, 0x5a3a22, CLK.x - 0.05, CLK.x + 0.05, 0, CLK.y - 0.6, CLK.z - 0.05, CLK.z + 0.05, 0.008);
const clockFace = (r, ticks = true) => { const g = new THREE.Group();
  const rim = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r + 0.06, r + 0.06, 0.08, 40), flat(0xd9a441)), 0.012); rim.rotation.x = PI / 2; g.add(rim);
  const face = picture(g, 2 * r, 2 * r, 0, 0, 0.045, (gg, W, H) => { gg.fillStyle = '#fbf6e6'; gg.beginPath(); gg.arc(W / 2, H / 2, W / 2, 0, 7); gg.fill();
    if (ticks) { gg.fillStyle = '#1e1428'; gg.font = '800 60px Montserrat'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * PI * 2; gg.fillText(String(i), W / 2 + Math.sin(a) * W * 0.38, H / 2 - Math.cos(a) * H * 0.38); } } }, 512);
  const mk = (len, w, col) => { const h = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), basic(col)); m.position.y = len / 2 - 0.03; h.add(m); h.position.z = 0.06; g.add(h); return h; };
  const hh = mk(r * 0.5, r * 0.09, 0x1e1428), mm = mk(r * 0.78, r * 0.06, 0x1e1428);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(r * 0.07, 14), basic(0x1e1428)); hub.position.z = 0.07; g.add(hub);
  return { g, hh, mm };
};
const bigClock = clockFace(0.62); bigClock.g.position.copy(CLK); scene.add(bigClock.g);
const wedge = new THREE.Mesh(new THREE.CircleGeometry(0.56, 24, PI / 2 - 11 / 60 * PI * 2, 11 / 60 * PI * 2), new THREE.MeshBasicMaterial({ color: 0xd63c3c, transparent: true, opacity: 0.85 }));
wedge.position.set(0, 0, 0.05); bigClock.g.add(wedge);
const wedgeLbl = card([['11 MIN', 1, '#ffffff']], 0.5, 0.2, { bg: '#d63c3c' }); wedgeLbl.position.set(0.32, 0.5, 0.08); bigClock.g.add(wedgeLbl); wedgeLbl.userData.s0 = 1;
const astro = makeToon({ shirt: VIOLET, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'buttons'], trim: 0xffd23a }); addRobe(astro, VIOLET, 0xffd23a); addGlasses(astro); scene.add(astro.root);
{ const hatG = new THREE.Group(); hatG.position.y = 0.22; astro.head.add(hatG); const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.55, 20), flat(0x3a2a6a)), 0.012); cone.position.y = 0.22; hatG.add(cone);
  for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.035, 5), basic(0xffd23a)); st.position.set(Math.sin(i * 1.6) * 0.16, 0.08 + i * 0.1, 0.2 - i * 0.04); hatG.add(st); } }
// las dos tiras (año juliano y año de las estaciones)
const STR = V(OX + 4.4, 0, -1.6);
surface(scene, tex.planks({ base: '#e9d9b0', line: '#cdb88a', n: 4 }, 2, 1), 2.1, 1.6, STR.x, 1.8, -1.85);
block(scene, 0x5a3a22, STR.x - 1.05, STR.x + 1.05, 0.96, 1.02, -1.95, -1.8, 0.012);
const strip = (y, len, col, label, z = -1.82, h = 0.3) => { const g = new THREE.Group(); g.position.set(STR.x - 0.55, y, z); scene.add(g);
  const m = card(label.map(s => [s, 1, '#ffffff']), len, h, { bg: col }); m.position.x = len / 2; g.add(m); return g; };
const stripJ = strip(2.2, 0.95, '#3b6fb0', ['AÑO JULIANO']);
const stripE = strip(1.6, 0.88, '#2f7a55', ['AÑO DE LAS', 'ESTACIONES'], -1.82, 0.42);
const extra = card([['+11 MIN', 1, '#ffffff']], 0.38, 0.3, { bg: '#d63c3c' }); extra.position.set(STR.x - 0.55 + 0.95 + 0.19, 2.2, -1.815); scene.add(extra); extra.userData.s0 = 1;
const ruler = new THREE.Group(); scene.add(ruler);
{ const r = card([["|  |  |  |  |  |  |", 1]], 0.7, 0.09, { bg: "#ffd23a" }); ruler.add(r); }
// el reloj de péndulo
const PEN = V(OX + 8.2, 0, -1.4);
block(scene, 0x6b3a22, PEN.x - 0.42, PEN.x + 0.42, 0, 2.0, PEN.z - 0.3, PEN.z + 0.1, 0.018);
block(scene, 0x6b3a22, PEN.x - 0.55, PEN.x + 0.55, 2.0, 3.05, PEN.z - 0.32, PEN.z + 0.12, 0.018);
block(scene, 0x2b1a10, PEN.x - 0.28, PEN.x + 0.28, 0.4, 1.85, PEN.z + 0.1, PEN.z + 0.12, 0.008);
const penClock = clockFace(0.42); penClock.g.position.set(PEN.x, 2.52, PEN.z + 0.13); scene.add(penClock.g);
const pendulum = new THREE.Group(); pendulum.position.set(PEN.x, 1.8, PEN.z + 0.13); scene.add(pendulum);
{ const rod = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 1.1), basic(0xd9a441)); rod.position.y = -0.55; pendulum.add(rod); const bob = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), flat(0xd9a441)), 0.01); bob.position.y = -1.15; pendulum.add(bob); }
const hero2 = makeToon({ shirt: SKY, hair: 0x6b3a22, hat: { type: 'top', color: 0x2f4a8a, band: 0x1b2440 }, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(hero2.root);
const watch = clockFace(0.13, false); scene.add(watch.g);
// la torre de minutos
const TWR = V(OX + 12.2, 0, -0.6);
const cubes = Array.from({ length: 14 }, (_, i) => { const m = card([["11'", 1, '#ffffff']], 0.42, 0.26, { bg: '#d63c3c' }); scene.add(m); return m; });
const dayCards = Array.from({ length: 3 }, (_, i) => { const m = dayPage(['1 DÍA', '2 DÍAS', '11 DÍAS'][i], 'SIGLOS'); m.scale.setScalar(0.75); scene.add(m); m.userData.s0 = 0.75; return m; });
const CUBE_T = i => sigloT - 0.15 + i * 0.12;
picture(scene, 1.0, 0.8, TWR.x + 1.4, 2.5, -1.97, (g, W, H) => { g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428'; g.font = '800 44px Montserrat'; g.textAlign = 'center'; g.fillText('1300', W / 2, H * 0.3); g.fillText('1500', W / 2, H * 0.55); g.fillText('1700', W / 2, H * 0.8); g.lineWidth = 10; g.strokeRect(0, 0, W, H); });
// la grilla de marzo con la primavera y la Pascua
const MAR = V(OX + 16.2, 1.85, -1.9), MW = 2.1, MH = 1.75;
const marPic = picture(scene, MW, MH, MAR.x, MAR.y, MAR.z, (g, W, H) => {
  g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, W, H); g.fillStyle = '#2f7a55'; g.fillRect(0, 0, W, H * 0.18);
  g.font = '800 70px Montserrat'; g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MARZO', W / 2, H * 0.09);
  const cw = W / 7, ch = (H * 0.82) / 5; g.font = '800 46px Montserrat'; g.fillStyle = '#1e1428';
  for (let d = 1; d <= 31; d++) { const col = (d - 1) % 7, row = Math.floor((d - 1) / 7); g.fillText(String(d), col * cw + cw / 2, H * 0.18 + row * ch + ch * 0.62); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 3; for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(i * cw, H * 0.18); g.lineTo(i * cw, H); g.stroke(); } for (let j = 0; j < 5; j++) { g.beginPath(); g.moveTo(0, H * 0.18 + j * ch); g.lineTo(W, H * 0.18 + j * ch); g.stroke(); }
  g.lineWidth = 16; g.strokeRect(0, 0, W, H);
}, 1024);
const mcell = (d, out = V(0, 0, 0)) => { const col = (d - 1) % 7, row = Math.floor((d - 1) / 7); return out.set(MAR.x - MW / 2 + (col + 0.5) * MW / 7, MAR.y + MH / 2 - MH * 0.18 - (row + 0.5) * (MH * 0.82 / 5) + 0.07, MAR.z + 0.04); };
const flower = new THREE.Group(); scene.add(flower);
{ for (let i = 0; i < 6; i++) { const p = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), flat(0xf06a9a)), 0.008); p.position.set(Math.cos(i * PI / 3) * 0.07, Math.sin(i * PI / 3) * 0.07, 0); flower.add(p); }
  const ctr = new THREE.Mesh(new THREE.CircleGeometry(0.045, 14), basic(0xffd23a)); ctr.position.z = 0.005; flower.add(ctr); }
const pascua = card([['PASCUA', 1, '#ffffff']], 0.5, 0.16, { bg: '#7a4fa0' }); scene.add(pascua); pascua.userData.s0 = 1;
const eq = card([['PRIMAVERA', 1, '#1e1428']], 0.56, 0.15, { bg: '#ffd9e6' }); scene.add(eq); eq.userData.s0 = 1;

// =====================================================================================
// OFICINA DE IMPUESTOS (x = 160)
// =====================================================================================
surface(scene, tex.bricks({ base: '#e8d6b0', mortar: '#cdb88a', rows: 8, cols: 4 }, 10, 3), 20, 9, TX, 4.5, -2.2);
surface(scene, tex.tiles({ base: '#c9b48c', line: '#9c875f', n: 4 }, 10, 8), 20, 14, TX, 0.001, 3, true);
k.plane(scene, INK, 20, 0.06, TX, 0.03, -2.19);
for (const x of [-2.6, -2.0]) { block(scene, 0x6f7f6a, TX + x - 0.28, TX + x + 0.28, 0, 1.5, -2.15, -1.6, 0.016); for (const y of [0.4, 0.85, 1.3]) block(scene, 0xd9a441, TX + x - 0.07, TX + x + 0.07, y, y + 0.04, -1.6, -1.57, 0.006); }
const DESK = { x0: TX - 0.95, x1: TX + 0.95, y: 0.86, z0: -0.5, z1: 0.35 };
block(scene, 0x7a4b2a, DESK.x0, DESK.x1, DESK.y - 0.08, DESK.y, DESK.z0, DESK.z1, 0.016);
block(scene, 0x6b3a22, DESK.x0 + 0.05, DESK.x1 - 0.05, 0, DESK.y - 0.08, DESK.z1 - 0.12, DESK.z1 - 0.06, 0.012);
const ledger = new THREE.Group(); ledger.position.set(TX - 0.2, DESK.y + 0.12, 0.05); ledger.rotation.x = -PI / 2 + 0.55; scene.add(ledger);
{ const pg = card([['AÑO', 0.8], ['FISCAL', 1, '#c8443a']], 0.62, 0.42, { bg: '#fbf6e6' }); ledger.add(pg); const cov = block(ledger, 0x8f2433, -0.34, 0.34, -0.24, 0.24, -0.03, -0.005, 0.008); }
const coinStacks = [];
for (const [dx, n] of [[0.45, 5], [0.62, 7], [0.78, 4]]) for (let i = 0; i < n; i++) { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.025, 16), flat(0xffd23a)), 0.006); m.position.set(TX + dx, DESK.y + 0.015 + i * 0.027, 0.0); scene.add(m); coinStacks.push(m); }
const chest = new THREE.Group(); chest.position.set(TX + 1.55, 0, 0.1); scene.add(chest);
block(chest, 0x6b3a22, -0.4, 0.4, 0, 0.5, -0.3, 0.3, 0.016); block(chest, 0xd9a441, -0.42, 0.42, 0.22, 0.28, -0.32, 0.32, 0.01);
const chestLid = new THREE.Group(); chestLid.position.set(0, 0.5, -0.3); chest.add(chestLid); block(chestLid, 0x7a4b2a, -0.42, 0.42, 0, 0.12, 0, 0.62, 0.014);
const rain = Array.from({ length: 10 }, () => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 14), flat(0xffd23a)), 0.006); m.visible = false; scene.add(m); return m; });
const clerk = makeToon({ shirt: GREY, hair: WIG, detail: ['collar', 'buttons', 'belt'], trim: 0xffffff }); addWig(clerk); addGlasses(clerk); scene.add(clerk.root);
// la pared con las dos hojas: 25 MARZO -> 6 ABRIL
const PG = V(TX, 2.35, -2.17);
const pgMar = card([['VIEJO', 0.45, '#5a3a22'], ['25', 1.4], ['MARZO', 0.6, '#c8443a']], 0.5, 0.66); pgMar.position.set(PG.x - 0.6, PG.y, PG.z); scene.add(pgMar);
const pgAbr = card([['HOY', 0.45, '#2f7a55'], ['6', 1.4], ['ABRIL', 0.6, '#c8443a']], 0.5, 0.66); pgAbr.position.set(PG.x + 0.6, PG.y, PG.z); scene.add(pgAbr); pgAbr.userData.s0 = 1;
const arrow = card([['→', 1, '#c8443a']], 0.4, 0.3, { bg: '#e8d6b0', border: '#e8d6b0' }); arrow.position.set(PG.x, PG.y, PG.z + 0.01); scene.add(arrow); arrow.userData.s0 = 1;
const xMar = new THREE.Group(); xMar.position.set(PG.x - 0.6, PG.y, PG.z + 0.015); scene.add(xMar);
for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.05), basic(0xd63c3c)); b.rotation.z = s * 0.9; xMar.add(b); }

// =====================================================================================
// POSES
// =====================================================================================
const head = { h: V(0, 0, 0), n: V(0, 0, 0), l: V(0, 0, 0), hi0: V(0, 0, 0), hi1: V(0, 0, 0), a: V(0, 0, 0), h2: V(0, 0, 0), cl: V(0, 0, 0) };
const IN_BED = t => t < c[2] || t >= c[15];

function poseCuarto(t) {
  const on = IN_BED(t);
  blanket.visible = candle.visible = flame.visible = on;
  PAGES.forEach(m => { m.visible = false; });
  if (!on) { sleepG.visible = false; hero.root.visible = false; fan.visible = false; return; }
  flame.scale.set(1 + 0.15 * Math.sin(t * 13), 1.7 + 0.3 * Math.sin(t * 17), 1);
  const day = t >= c[15] ? 0 : prog(t, despT - 0.3, despT + 0.1);
  winD.visible = day > 0.5; winN.visible = !winD.visible; moon.visible = winN.visible; sunW.visible = winD.visible;
  // hojas: vuelan del calendario al piso; en el loop vuelve a empezar
  const loop = t >= c[15];
  for (let i = 0; i < 11; i++) {
    const m = PAGES[i], t0 = loop ? T2(i) : T1(i), u = lin(t, t0, t0 + 1.0), home = PAGE_HOME(i), land = LAND[i];
    if (!loop && t >= desapT + 0.15) { m.visible = false; continue; }
    m.visible = true;
    if (t < t0) { m.position.copy(home); m.rotation.set(0, 0, 0); m.scale.setScalar(1); continue; }
    const side = i % 2 ? 1 : -1;
    m.position.set(lerp(home.x, land.x, u) + side * 0.5 * Math.sin(PI * u), lerp(home.y, land.y, u * u) + 0.55 * Math.sin(PI * u), lerp(home.z + 0.05, land.z, smooth(u)));
    m.rotation.set(lerp(0, -PI / 2, smooth(u)), 0, side * (0.6 * Math.sin(PI * u * 1.5)) + (i * 0.7) * u);
    let s = 1;
    if (!loop && t > desapT - 0.1) s = 1 - lin(t, desapT - 0.1, desapT + 0.15);
    if (!loop && t > c[1] + 0.3 && t < desapT && i % 3 === 0) s = Math.max(0, 1 - lin(t, c[1] + 0.3, c[1] + 0.9));   // las que junta
    m.scale.setScalar(Math.max(s, 0.001)); if (s < 0.01) m.visible = false;
  }
  page14.visible = true;
  // durmiendo (antes de despertarse y en el loop)
  const asleep = t < despT || loop;
  sleepG.visible = asleep;
  if (asleep) {
    sleepG.position.set(BX + 0.32, 0.6, -1.38); sleepG.rotation.set(-0.42, 0, PI / 2); sleepG.scale.setScalar(0.82); sleepG.updateMatrixWorld(true);
    const lt = loop ? Math.max(0, t - c[15]) : t;
    sleeper.pose({ y: 0, face: 0, look: V(BX - 1.0, 3.5, 2.5), blink: 1, mood: 'neutral', squash: 1 + 0.03 * Math.sin(t * 3.2), tilt: 0.05 * Math.sin(t * 1.6), handL: V(BX - 0.5, 0.95, -0.85), wL: 0.7, handR: V(BX - 0.35, 0.9, -0.95), wR: 0.6 });
    if (loop && t < c[15] + 0.7) { const u = smooth(lin(t, c[15], c[15] + 0.6)); sleepG.position.y = 0.6 + 0.45 * (1 - u); sleepG.rotation.x = lerp(-1.0, -0.42, u); }
    sleeper.head.getWorldPosition(head.h);
    zz.forEach((m, i) => { const u = ((t * 0.7 + i / 3) % 1); k.glyphAt(m, head.h, 0.25 + 0.3 * u, 0.25 + 0.6 * u, (loop ? lin(t, c[15] + 0.5, c[15] + 0.8) : 1) * Math.sin(PI * u) * 1.0, 0.3 * Math.sin(t * 2 + i)); });
    hero.root.visible = false; fan.visible = false; return;
  }
  zz.forEach(m => { m.visible = false; });
  // despierto: salta de la cama y mira el calendario; junta hojas; se le esfuman
  const hx = BX + 0.2, hz = -0.38;
  let p;
  if (t < c[1]) p = { x: hx, z: hz, face: -0.25, y: hop(t, despT, 0.35, 0.5), squash: settle(t, despT + 0.5, 0.16) * breathe(t, 1), look: t < catT - 0.1 ? V(CAL.x, CAL.y + 0.4, hz + 1.2) : toCam(V(hx, 1.4, hz), 3), handL: V(hx - 0.35, 1.55, hz + 0.25), handR: V(hx + 0.35, 1.55, hz + 0.25), wL: back(lin(t, juevT, juevT + 0.3)), wR: back(lin(t, juevT, juevT + 0.3)), ...moodAt(t, [[0, 'surprised'], [despT + 0.6, 'worried'], [catT, 'surprised']]) };
  else if (t < once1T) { const u = win(t, c[1], once1T + 0.2, 0.3); p = { x: hx, z: hz, face: 0.1, crouch: 0.55 * u, lean: 0.35 * u, look: V(hx, 0, hz + 0.6), handR: V(hx + 0.2, 0.25 + 0.6 * (1 - u), hz + 0.5), wR: u, ...moodAt(t, [[0, 'worried']]) }; }
  else p = { x: hx, z: hz, face: 0.05, y: hop(t, once1T + 0.05, 0.1), look: t < desapT ? V(hx + 0.3, 1.3, hz + 0.6) : toCam(V(hx, 1.4, hz), 3), handR: V(hx + 0.42, 1.0, hz + 0.45), wR: 1, handL: V(hx - 0.32, 1.2, hz + 0.4), wL: win(t, desapT, c[2], 0.2), ...moodAt(t, [[0, 'surprised'], [desapT, 'worried']]) };
  P(hero, p, t, 1); hero.head.getWorldPosition(head.h);
  heroCap.rotation.z = 0.5 + 0.2 * Math.sin(t * 6) * (t < c[1] ? 1 : 0.3);
  puffA(t, despT, hx, hz + 0.1, -1); puffB(t, despT + 0.05, hx, hz + 0.1, 1);
  // las hojas en la mano
  const fanOn = t >= once1T - 0.25 && t < desapT + 0.25;
  fan.visible = fanOn;
  if (fanOn) { hero.hand(1, tmp); fan.position.copy(tmp).add(tmp2.set(0.02, 0.08, 0.08)); fan.rotation.set(0, -0.1, 0.06 * Math.sin(t * 4)); fan.scale.setScalar(back(lin(t, once1T - 0.25, once1T + 0.05)) * (1 - lin(t, desapT, desapT + 0.2))); }
  puffC(t, desapT, hx + 0.35, hz + 0.5, 1, 1.2); puffD(t, desapT + 0.05, BX - 0.4, -0.2, -1, 0.05);
  k.glyphAt(bang, head.h, 0.38, 0.3, inR(t, catT - 0.05, c[1] + 0.3) ? popIn(t, catT, c[1] + 0.3) : 0, 0.1 * Math.sin(t * 7));
}

function poseCalle(t) {
  const talkOn = inR(t, c[2], c[3]), mob = inR(t, c[5], c[8]);
  PLAC.forEach(g => { g.visible = mob; });
  if (!talkOn && !mob) { hide(neighbor, ...crowd); if (!IN_BED(t)) hero.root.visible = false; historians.forEach(h => { h.root.visible = false; }); folder.visible = loupe.visible = false; return; }
  const FR = c[6] + 0.25, tt = mob ? Math.min(t, FR) : t;            // al revelarse el cuadro, la multitud queda congelada
  if (talkOn) {
    const nx = SX - 0.5, nz = 0.3, ang = win(t, creerT - 0.1, c[3], 0.2);
    P(neighbor, { x: nx, z: nz, face: 0.35, y: hop(t, creerT, 0.14) + hop(t, devT, 0.12), look: t < devT ? head.h : toCam(V(nx, 1.4, nz), 3), handL: V(nx - 0.35, 1.5 + 0.1 * Math.sin(t * 8), nz + 0.3), handR: V(nx + 0.35, 1.5 + 0.1 * Math.sin(t * 8 + 1), nz + 0.3), wL: ang, wR: ang,
      ...moodAt(t, [[0, 'surprised'], [creerT, 'angry'], [devT, 'worried']]) }, t, 2);
    neighbor.head.getWorldPosition(head.n);
    const hx = SX + 0.5, hz = 0.25;
    hero.root.visible = true;
    P(hero, { x: hx, z: hz, face: -0.4, look: head.n, handR: V(hx + 0.1, 1.6, hz + 0.2), wR: 0.8, tilt: 0.12, ...moodAt(t, [[0, 'worried']]) }, t, 1);
    hero.head.getWorldPosition(head.h); heroCap.rotation.z = 0.5;
    k.glyphAt(qMark, head.n, -0.4, 0.28, popIn(t, devT - 0.1, c[3]), 0.15 * Math.sin(t * 5));
    hide(...crowd); historians.forEach(h => { h.root.visible = false; }); folder.visible = loupe.visible = false;
    return;
  }
  // la multitud (el vecino y el protagonista adelante, los demás atrás)
  const shout = u => 0.08 * Math.abs(Math.sin(u * 6));
  const nx = SX - 0.55, nz = 0.35;
  P(neighbor, { x: nx, z: nz, face: 0.2, y: shout(tt), look: toCam(V(nx, 1.4, nz), 3), handR: V(nx + 0.2, 1.95 + 0.08 * Math.sin(tt * 6), nz + 0.15), wR: 1, handL: V(nx - 0.38, 1.4 + 0.15 * Math.sin(tt * 6 + 1), nz + 0.3), wL: 1, mood: 'angry' }, tt, 2);
  neighbor.hand(1, tmp); PLAC[0].position.copy(tmp).add(tmp2.set(0, -0.55, -0.03)); PLAC[0].rotation.z = 0.06 * Math.sin(tt * 5);
  const hx = SX + 0.6, hz = 0.3;
  hero.root.visible = true;
  P(hero, { x: hx, z: hz, face: -0.2, y: shout(tt + 0.5), look: toCam(V(hx, 1.4, hz), 3), handR: V(hx + 0.38, 1.45 + 0.15 * Math.sin(tt * 6), hz + 0.3), wR: 1, handL: V(hx - 0.15, 1.85 + 0.06 * Math.sin(tt * 6 + 2), hz + 0.15), wL: 1, mood: 'angry' }, tt, 1);
  hero.hand(0, tmp); PLAC[1].position.copy(tmp).add(tmp2.set(0, -0.5, -0.03)); PLAC[1].rotation.z = -0.08 * Math.sin(tt * 5 + 1);
  heroCap.rotation.z = 0.5 + 0.15 * Math.sin(tt * 6);
  crowd.forEach((p, i) => { const [dx, dz] = CROWD[i], x = SX + dx, z = dz; P(p, { x, z, face: -Math.sign(dx) * 0.3, y: shout(tt + i), look: toCam(V(x, 1.4, z), 4), handR: V(x + 0.3, 1.5 + 0.2 * Math.sin(tt * 6 + i), z + 0.3), wR: 1, handL: i === 2 ? V(x - 0.1, 1.9, z + 0.1) : null, wL: i === 2 ? 1 : 0, mood: i % 2 ? 'angry' : 'surprised' }, tt, 3 + i); });
  crowd[2].hand(0, tmp); PLAC[2].position.copy(tmp).add(tmp2.set(0, -0.48, -0.03)); PLAC[2].rotation.z = 0.05 * Math.sin(tt * 4);
  // la galería: dos historiadores delante del cuadro
  const gal = t >= c[6];
  historians.forEach(h => { h.root.visible = gal; }); folder.visible = loupe.visible = gal;
  if (!gal) return;
  const shake = s => 0.25 * Math.sin(t * 9) * win(t, s, s + 1.2, 0.2);
  const h0x = SX - 0.45, h1x = SX + 0.45, hz2 = FZ + 1.6;
  P(historians[0], { x: h0x, y: GY, z: hz2, face: 0.35, look: t < regT ? V(SX - 0.3, 1.0, 0) : toCam(V(h0x, GY + 1.4, hz2), 3), handR: V(h0x + 0.3, GY + 1.45, hz2 + 0.35), wR: 1, ...moodAt(t, [[0, 'neutral'], [regT, 'sly']]) }, t, 8);
  historians[0].head.rotation.y += shake(regT); historians[0].head.getWorldPosition(head.hi0);
  historians[0].hand(1, tmp); loupe.position.copy(tmp).add(tmp2.set(0.05, 0.22, 0.05)); loupe.rotation.set(0, 0, 0.2);
  P(historians[1], { x: h1x, y: GY, z: hz2, face: -0.3, look: t < regT - 0.2 ? V(SX, 1.4, 0) : toCam(V(h1x, GY + 1.4, hz2), 3), handL: V(h1x - 0.2, GY + 1.12, hz2 + 0.4), handR: V(h1x + 0.2, GY + 1.12, hz2 + 0.4), wL: 1, wR: 1, y: GY + hop(t, distT, 0.1), ...moodAt(t, [[0, 'neutral'], [regT - 0.2, 'worried'], [c[7] + 0.3, 'sly']]) }, t, 9);
  historians[1].head.rotation.y += shake(regT - 0.1); historians[1].head.getWorldPosition(head.hi1);
  historians[1].hand(0, tmp); historians[1].hand(1, tmp2); folder.position.copy(tmp).lerp(tmp2, 0.5).add(tmp3.set(0, 0.2, 0.06)); folder.rotation.set(-0.1, -0.2, 0.03 * Math.sin(t * 3));
  folder.scale.setScalar(back(lin(t, regT - 0.3, regT)));
  // el señalador: en el cartel del cuadro (c[7]) el historiador apunta adentro
}

function poseParlamento(t) {
  const on = inR(t, c[3], c[5]);
  gavel.visible = on; crosses.forEach(x => { x.visible = false; });
  FLAGS.forEach(f => { f.visible = false; }); ukFlag.visible = false;
  if (!on) { hide(lord, ...lords); return; }
  // cruces sobre el 3..13
  crosses.forEach((x, i) => { const s = back(lin(t, XT(i), XT(i) + 0.2)); x.visible = s > 0.01; x.scale.setScalar(Math.max(s, 0.001)); });
  const atMap = t >= c[4];
  let lx = PX - 0.45, lz = -0.75;
  if (!atMap) {
    const strike = Math.max(win(t, leyT - 0.25, leyT + 0.1, 0.12), win(t, borroT + 0.6, borroT + 0.95, 0.12));
    P(lord, { x: lx, z: lz, face: 0.15, y: 0, look: t < borroT ? toCam(V(lx, 1.4, lz), 3) : V(EASEL.x, EASEL.y, EASEL.z), handR: V(lx + 0.4, lerp(1.12, 0.92, strike), lz + 0.6), wR: 1, handL: talk(t, lx, lz, -1), wL: t < leyT ? 0.8 : 0,
      ...moodAt(t, [[0, 'sly'], [leyT, 'angry'], [borroT + 0.4, 'happy'], [granT, 'sly']]) }, t, 4);
    lord.hand(1, tmp); gavel.position.copy(tmp).add(tmp2.set(0, 0.08, 0.02)); gavel.rotation.set(0, 0, -0.5 * strike);
  } else {
    lx = MAPC.x + MAPW / 2 + 0.42; lz = MAPC.z - 0.15;
    P(lord, { x: lx, z: lz, face: -0.7, lean: 0.15, look: t < cientoT ? mp(0.5, 0.6) : toCam(V(lx, 1.4, lz), 3), handR: mp(0.85, 0.45, tmp3).clone().setY(1.0), wR: win(t, saltoT, c[5], 0.3), handL: talk(t, lx, lz, -1), wL: 0.5,
      ...moodAt(t, [[0, 'neutral'], [euroT + 0.3, 'surprised'], [cientoT, 'worried']]) }, t, 4);
    gavel.visible = false;
    FLAGS.forEach((f, i) => { const s = back(lin(t, FLAG_T(i), FLAG_T(i) + 0.25)); f.visible = s > 0.01; f.scale.setScalar(Math.max(s, 0.001)); f.rotation.y = 0.15 * Math.sin(t * 3 + i); });
    const su = back(lin(t, saltoT, saltoT + 0.3)); ukFlag.visible = su > 0.01; ukFlag.scale.setScalar(Math.max(su, 0.001)); ukFlag.rotation.z = 0.1 * Math.sin(t * 6);
  }
  lord.head.getWorldPosition(head.l);
  lords.forEach((l, i) => { const [dx, dz] = LORDS[i], x = PX + dx, cheer = win(t, colT - 0.3, c[4] + 0.6, 0.2);
    P(l, { x, z: dz, y: hop(t, colT + 0.1 * i, 0.15) * (atMap ? 0 : 1), face: -Math.sign(dx) * 0.4, look: atMap ? V(MAPC.x, 1, MAPC.z) : head.l, handR: V(x + 0.15, 1.85, dz + 0.25), wR: cheer, ...moodAt(t, [[0, 'neutral'], [colT - 0.3, 'happy']]) }, t, 5 + i); });
  k.glyphAt(bang2, head.l, 0.38, 0.3, atMap ? popIn(t, euroT + 0.2, c[5]) : 0, 0.1 * Math.sin(t * 7));
}

function poseObs(t) {
  const on = inR(t, c[8], c[13]);
  watch.g.visible = false; flower.visible = pascua.visible = eq.visible = on; ruler.visible = false;
  cubes.forEach(m => { m.visible = false; }); dayCards.forEach(m => { m.visible = false; });
  if (!on) { hide(astro, hero2); return; }
  // el reloj gigante: agujas girando y la cuña de 11 minutos
  bigClock.mm.rotation.z = -t * 1.2; bigClock.hh.rotation.z = -t * 0.1;
  const ws = back(lin(t, once8T - 0.1, once8T + 0.25)); S(wedge, ws); S(wedgeLbl, back(lin(t, minT - 0.1, minT + 0.2)));
  wedge.rotation.z = 0.05 * Math.sin(t * 4);
  // el astrónomo va de estación en estación
  let ax, az, p;
  if (t < c[9]) { ax = CLK.x - 1.3; az = -0.4; p = { look: t < chicoT ? V(CLK.x, CLK.y, CLK.z) : toCam(V(ax, 1.4, az), 3), handR: V(ax + 0.5, 1.6, az + 0.25), wR: win(t, motT, c[9], 0.3), y: hop(t, once8T, 0.12), ...moodAt(t, [[0, 'neutral'], [chicoT, 'sly'], [once8T, 'surprised']]) }; }
  else if (t < c[10]) { ax = STR.x - 1.05; az = -0.8; const meas = win(t, julT, estT + 0.5, 0.3);
    p = { look: t < estT ? V(STR.x + 0.3, 1.9, STR.z) : toCam(V(ax, 1.4, az), 3), handR: V(ax + 0.5, 1.75, az + 0.1), wR: meas, handL: talk(t, ax, az, -1), wL: 0.6, y: hop(t, largoT, 0.1), ...moodAt(t, [[0, 'neutral'], [largoT, 'surprised']]) };
    ruler.visible = meas > 0.05; ruler.position.set(lerp(STR.x - 0.2, STR.x + 0.35, prog(t, julT, largoT + 0.4)), 1.92, -1.78); }
  else if (t < c[11]) { ax = PEN.x - 1.1; az = -0.55; p = { look: V(PEN.x, 2.5, PEN.z), handL: talk(t, ax, az, -1), wL: 0.5, ...moodAt(t, [[0, 'neutral'], [cualqT, 'worried']]) }; }
  else if (t < c[12]) { ax = TWR.x + 0.85; az = -0.2; p = { face: -0.4, look: V(TWR.x, 1.8 + 1.4 * lin(t, sigloT, hicT), TWR.z), handR: V(ax - 0.4, 1.6, az + 0.2), wR: win(t, hicT, c[12], 0.2), y: hop(t, dias11T, 0.15), ...moodAt(t, [[0, 'surprised'], [dias11T, 'worried']]) }; }
  else { ax = MAR.x + 1.45; az = -0.9; p = { face: -0.45, look: t < corrT ? mcell(14) : toCam(V(ax, 1.4, az), 3), handL: mcell(16).clone().setZ(MAR.z + 0.3), wL: win(t, primT, corrT, 0.3), ...moodAt(t, [[0, 'neutral'], [antesT, 'surprised'], [corrT, 'worried']]) }; }
  P(astro, { x: ax, z: az, face: p.face ?? 0.3, ...p }, t, 6); astro.head.getWorldPosition(head.a);
  // las tiras crecen
  stripJ.scale.x = Math.max(0.001, back(lin(t, c[9], c[9] + 0.5))); stripE.scale.x = Math.max(0.001, back(lin(t, c[9] + 0.2, c[9] + 0.7)));
  S(extra, back(lin(t, largoT - 0.2, largoT + 0.1)));
  // el reloj de péndulo y el protagonista con su reloj de bolsillo
  pendulum.rotation.z = 0.32 * Math.sin(t * 3.4);
  const spin = inR(t, finalT, c[11]) ? (t - finalT) * 9 : 0;
  penClock.mm.rotation.z = -(t * 0.9) - spin * 1.3 + 0.8 * lin(t, atrasT, atrasT + 0.6); penClock.hh.rotation.z = -t * 0.08 - spin * 0.4;
  if (inR(t, c[10], c[11])) {
    const hx = PEN.x + 0.95, hz = -0.3;
    P(hero2, { x: hx, z: hz, face: -0.45, look: t < atrasT ? V(PEN.x, 2.5, PEN.z) : t < finalT ? V(hx - 0.2, 1.2, hz + 0.5) : toCam(V(hx, 1.4, hz), 3), handL: V(hx - 0.32, 1.0 + 0.05 * Math.sin(t * (t > finalT ? 14 : 2)), hz + 0.45), wL: 1, y: hop(t, cualqT, 0.12),
      ...moodAt(t, [[0, 'neutral'], [atrasT, 'worried'], [cualqT, 'surprised']]) }, t, 7);
    hero2.head.getWorldPosition(head.h2);
    hero2.hand(0, tmp); watch.g.visible = true; watch.g.position.copy(tmp).add(tmp2.set(0, 0.08, 0.06)); watch.g.rotation.set(-0.2, 0.3, 0); watch.g.scale.setScalar(0.6);
    watch.mm.rotation.z = -t * 6; watch.hh.rotation.z = -t * 0.5;
  } else hide(hero2);
  // la torre de minutos
  if (inR(t, c[11], c[12])) {
    cubes.forEach((m, i) => { const t0 = CUBE_T(i), u = lin(t, t0, t0 + 0.35); if (t < t0) return; m.visible = true;
      const yy = 0.13 + i * 0.27; m.position.set(TWR.x + 0.03 * Math.sin(i * 2.3), lerp(yy + 2.2, yy, u * u), TWR.z); m.rotation.z = (1 - u) * 0.6 * (i % 2 ? 1 : -1) + 0.02 * Math.sin(i); });
    dayCards.forEach((m, i) => { const t0 = hicT - 0.1 + i * 0.25; const s = back(lin(t, t0, t0 + 0.3)); m.visible = s > 0.01; m.scale.setScalar(Math.max(s, 0.001) * 0.6); m.position.set(TWR.x + [-0.38, 0.4, 0][i], [2.0, 2.5, 3.95][i], TWR.z + 0.1 + 0.05 * i); m.rotation.z = [0.12, -0.12, 0][i]; });
  }
  // la grilla de marzo: la primavera se corre del 21 al 11; la Pascua detrás
  const fu = smooth(lin(t, antesT - 0.25, c[13] - 0.4));
  { const dd = lerp(21, 11, fu), d0 = Math.floor(dd), f = dd - d0; mcell(d0, tmp).lerp(mcell(Math.min(d0 + 1, 31), tmp2), f); flower.position.copy(tmp).add(tmp3.set(0, 0.0, 0.04)); }
  S(flower, back(lin(t, primT - 0.1, primT + 0.25)) * (1 + 0.08 * Math.sin(t * 6))); flower.rotation.z = t * 1.5;
  eq.position.copy(flower.position).add(tmp3.set(0, 0.2, 0.01)); S(eq, back(lin(t, primT, primT + 0.25)));
  { const pu = smooth(lin(t, pascT - 0.1, c[13] - 0.2)), dd = lerp(28, 17, pu), d0 = Math.floor(dd), f = dd - d0; mcell(d0, tmp).lerp(mcell(Math.min(d0 + 1, 31), tmp2), f); pascua.position.copy(tmp).add(tmp3.set(0, -0.1, 0.05)); }
  S(pascua, back(lin(t, pascT - 0.2, pascT + 0.1))); pascua.rotation.z = 0.06 * Math.sin(t * 5);
}

function poseOficina(t) {
  const on = t >= c[13] && t < c[15];
  rain.forEach(m => { m.visible = false; });
  if (!on) { hide(clerk); return; }
  const wk = t >= corr2T + 0.1 ? go(t, corr2T + 0.1, impT - 0.1, TX - 0.6, TX + 1.05, 0.7) : null, cx = wk ? wk.x : TX - 0.6, cz = -0.95;
  const walking = wk && t < impT - 0.05 ? { walk: wk.walk, phase: wk.phase, face: wk.face } : {};
  P(clerk, { x: cx, z: cz, face: 0.1, ...walking, y: hop(t, seisT, 0.12) + hop(t, impT, 0.15), look: t < fiscT ? toCam(V(cx, 1.4, cz), 3) : t < seisT ? V(TX - 0.25, DESK.y, 0) : t < corr2T ? V(PG.x, PG.y, PG.z) : toCam(V(cx, 1.4, cz), 3),
    handR: t < corr2T ? V(cx + 0.4, 1.05, cz + 0.55) : V(cx + 0.55, 1.15, cz + 0.6), wR: 1, handL: t < seisT ? V(cx - 0.35, 1.0, cz + 0.6) : V(cx - 0.45, 1.75, cz + 0.2), wL: t < seisT ? 0.8 : win(t, seisT, corr2T + 0.6, 0.2),
    ...moodAt(t, [[0, 'neutral'], [fiscT, 'happy'], [veintT, 'neutral'], [corr2T, 'sly'], [impT, 'happy']]) }, t, 10);
  clerk.head.getWorldPosition(head.cl);
  pgMar.userData.s0 = 1; S(pgMar, back(lin(t, veintT - 0.15, veintT + 0.15))); S(pgAbr, back(lin(t, seisT - 0.15, seisT + 0.15))); pgAbr.rotation.z = 0.03 * Math.sin(t * 3);
  S(arrow, back(lin(t, corr2T - 0.1, corr2T + 0.2)) * (1 + 0.1 * Math.sin(t * 8)));
  xMar.visible = t > marzoT + 0.25; xMar.scale.setScalar(Math.max(0.001, back(lin(t, marzoT + 0.25, marzoT + 0.5))));
  chestLid.rotation.x = -1.2 * prog(t, corr2T, corr2T + 0.4);
  rain.forEach((m, i) => { const t0 = impT - 0.2 + i * 0.1, u = (t - t0) / 0.6; if (u <= 0 || u >= 1) return; m.visible = true; m.position.set(TX + 1.55 + 0.25 * Math.sin(i * 2.1), lerp(2.2, 0.45, u), 0.1 + 0.15 * Math.cos(i * 1.7)); m.rotation.set(t * 6 + i, 0, t * 4); });
  coinStacks.forEach((m, i) => { m.rotation.y = t * 2 + i; });
}

// ---------- cámara ----------
const shots = [
  // CUARTO: duerme y el calendario suelta hojas (la cámara ya viaja en el cuadro 0)
  { t: -0.6, pos: [BX - 0.1, 1.95, 5.3], look: [BX - 0.45, 1.3, -1.4] },
  { t: 1.3, pos: [BX - 0.6, 1.75, 2.7], look: [BX - 0.65, 1.45, -1.5], glide: true },
  { t: 2.2, pos: [BX - 0.68, 1.8, 2.0], look: [BX - 0.7, 1.65, -1.9] },
  { t: despT - 0.05, pos: [BX + 0.35, 1.4, 3.1], look: [BX + 0.2, 1.3, -0.9] },
  { t: juevT, pos: [BX - 0.3, 1.7, 2.95], look: [BX - 0.3, 1.55, -1.4] },
  { t: c[1], pos: [BX + 0.38, 1.35, 3.0], look: [BX + 0.35, 0.75, -0.4] },
  { t: once1T + 0.15, pos: [BX + 0.55, 1.45, 3.2], look: [BX + 0.55, 1.25, -0.6], glide: true },
  { t: desapT, pos: [BX + 0.0, 1.35, 3.3], look: [BX - 0.05, 0.9, -0.6] },
  // CALLE: el vecino
  { t: c[2], pos: [SX, 1.55, 4.5], look: [SX, 1.2, 0], cut: true },
  { t: creerT + 0.2, pos: [SX - 0.42, 1.5, 2.1], look: [SX - 0.42, 1.35, 0.3] },
  { t: devT + 0.35, pos: [SX + 0.35, 1.5, 2.7], look: [SX + 0.35, 1.3, 0.3], glide: true },
  // PARLAMENTO: la ley
  { t: c[3], pos: [PX + 0.38, 1.8, 5.2], look: [PX + 0.38, 1.35, -0.6], cut: true },
  { t: leyT - 0.2, pos: [PX - 0.62, 1.45, 1.8], look: [PX - 0.62, 1.2, -0.6] },
  { t: borroT + 0.05, pos: [EASEL.x, EASEL.y + 0.05, 1.9], look: [EASEL.x, EASEL.y, EASEL.z] },
  { t: granT - 0.35, pos: [PX + 0.4, 2.0, 5.1], look: [PX + 0.4, 1.45, -0.8], glide: true },
  // el mapa de Europa
  { t: c[4], pos: [MAPC.x, 2.7, 3.1], look: [MAPC.x, 0.95, 0.9] },
  { t: euroT, pos: [MAPC.x + 0.05, 2.65, 2.55], look: [MAPC.x + 0.05, 0.88, 0.85] },
  { t: saltoT + 0.2, pos: [MAPC.x - 0.3, 2.25, 2.05], look: [MAPC.x - 0.3, 0.88, 0.5], glide: true },
  { t: cientoT + 0.35, pos: [MAPC.x + 0.55, 1.8, 4.9], look: [MAPC.x + 0.55, 1.2, 0.6] },
  // CALLE: la multitud
  { t: c[5], pos: [SX, 1.75, 5.3], look: [SX, 1.35, -0.3], cut: true },
  { t: calleT - 0.6, pos: [SX + 0.6, 1.6, 3.4], look: [SX + 0.6, 1.4, 0] },
  { t: devuT - 0.05, pos: [SX - 0.32, 2.15, 4.6], look: [SX - 0.32, 2.1, 0.3] },
  // ...y era un cuadro: la cámara sale por el marco
  { t: c[6], pos: [SX, 1.6, 5.0], look: [SX, 1.4, 0] },
  { t: c[6] + 1.4, pos: [SX, 0.85, 17.5], look: [SX, 1.0, 6.0], glide: true },
  { t: regT - 0.2, pos: [SX + 0.1, -0.75, 11.5], look: [SX + 0.1, -1.05, FZ + 1.6] },
  { t: distT, pos: [SX + 0.4, -0.95, 9.9], look: [SX + 0.4, -1.05, FZ + 1.6] },
  // el cartel dentro del cuadro
  { t: c[7], pos: [SX - 0.1, 1.9, 9.6], look: [SX - 0.1, 1.7, 0], glide: true },
  { t: cartelT - 0.05, pos: [SX - 0.5, 2.05, 4.2], look: [SX - 0.5, 1.95, 0.3] },
  { t: cuadroT + 0.1, pos: [SX, 1.2, 15.5], look: [SX, 1.25, 6.0], glide: true },
  { t: eleccT - 0.1, pos: [SX + 0.3, 4.7, 2.0], look: [SX + 0.3, 4.62, -2.0], glide: true },
  // OBSERVATORIO: once minutos
  { t: c[8], pos: [OX + 0.35, 1.65, 4.8], look: [OX + 0.35, 1.4, -0.8], cut: true },
  { t: chicoT - 0.2, pos: [CLK.x + 0.12, CLK.y, 2.7], look: [CLK.x + 0.12, CLK.y, CLK.z] },
  { t: minT, pos: [CLK.x + 0.22, CLK.y + 0.22, 1.5], look: [CLK.x + 0.22, CLK.y + 0.22, CLK.z] },
  // las tiras
  { t: c[9], pos: [STR.x - 0.25, 1.85, 3.4], look: [STR.x - 0.25, 1.8, -1.6], glide: true },
  { t: julT + 0.9, pos: [STR.x + 0.1, 1.95, 2.4], look: [STR.x + 0.1, 1.92, -1.6], glide: true },
  { t: largoT, pos: [STR.x + 0.12, 2.15, 1.9], look: [STR.x + 0.12, 2.15, -1.6] },
  { t: estT - 0.2, pos: [STR.x - 0.6, 1.6, 3.2], look: [STR.x - 0.6, 1.45, -0.8] },
  // el reloj de péndulo
  { t: c[10], pos: [PEN.x + 0.3, 1.9, 4.0], look: [PEN.x + 0.3, 1.7, -1.0], glide: true },
  { t: atrasT - 0.1, pos: [PEN.x, 2.5, 1.6], look: [PEN.x, 2.5, PEN.z] },
  { t: atrasT + 0.6, pos: [PEN.x + 0.05, 2.45, 1.45], look: [PEN.x + 0.05, 2.45, PEN.z] },
  { t: finalT, pos: [PEN.x + 0.95, 1.4, 2.4], look: [PEN.x + 0.95, 1.3, -0.3], glide: true },
  { t: cualqT, pos: [PEN.x + 0.9, 1.45, 2.5], look: [PEN.x + 0.9, 1.3, -0.3] },
  { t: c[11] - 0.55, pos: [PEN.x + 0.92, 1.5, 1.9], look: [PEN.x + 0.92, 1.4, -0.3] },
  // la torre de minutos
  { t: c[11], pos: [TWR.x + 0.4, 1.5, 3.9], look: [TWR.x + 0.4, 1.2, -0.6], glide: true },
  { t: hicT, pos: [TWR.x + 0.3, 2.6, 4.0], look: [TWR.x + 0.3, 2.4, -0.6], glide: true },
  { t: dias11T + 0.15, pos: [TWR.x, 3.3, 3.0], look: [TWR.x, 3.2, -0.6] },
  // la grilla de marzo
  { t: c[12], pos: [MAR.x, 1.85, 4.2], look: [MAR.x, 1.75, -1.6], glide: true },
  { t: antesT, pos: [MAR.x + 0.0, 1.7, 1.4], look: [MAR.x + 0.0, 1.68, MAR.z] },
  { t: pascT - 0.1, pos: [MAR.x - 0.2, 1.5, 1.25], look: [MAR.x - 0.2, 1.45, MAR.z], glide: true },
  { t: corrT + 0.1, pos: [MAR.x + 1.3, 1.55, 2.0], look: [MAR.x + 1.35, 1.4, -0.9] },
  // OFICINA: el año fiscal
  { t: c[13], pos: [TX + 0.1, 1.7, 4.8], look: [TX + 0.1, 1.35, -0.6], cut: true },
  { t: notaT, pos: [TX, 1.55, 2.6], look: [TX, 1.4, -0.9] },
  { t: fiscT - 0.1, pos: [TX - 0.34, 1.32, 2.6], look: [TX - 0.34, 1.1, -0.3] },
  { t: seisT - 0.15, pos: [TX + 0.45, 2.0, 2.0], look: [TX + 0.45, 1.95, -1.5] },
  { t: c[14], pos: [TX + 0.1, 1.75, 3.6], look: [TX + 0.1, 1.6, -1.0] },
  { t: veintT, pos: [TX - 0.6, 1.8, 2.0], look: [TX - 0.6, 1.75, -1.5] },
  { t: corr2T + 0.15, pos: [TX + 0.05, 1.95, 2.45], look: [TX + 0.05, 1.9, PG.z], glide: true },
  { t: impT - 0.1, pos: [TX + 1.15, 1.45, 3.4], look: [TX + 1.15, 1.05, -0.4] },
  // CUARTO: se vuelve a dormir (loop)
  { t: c[15], pos: [BX - 0.6, 1.75, 2.7], look: [BX - 0.65, 1.45, -1.5], cut: true },
  { t: nocheT + 0.3, pos: [BX - 0.2, 1.85, 4.0], look: [BX - 0.45, 1.3, -1.4], glide: true },
  { t: once15T - 0.1, pos: [BX - 0.68, 1.8, 2.0], look: [BX - 0.7, 1.65, -1.9] },
  { t: menosT - 0.1, pos: [BX - 0.2, 1.85, 4.3], look: [BX - 0.45, 1.3, -1.4] },
];
k.shots(shots);

// ---------- carteles (4 grandes, ninguno antes de 2,5 s) ----------
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: '¡11 DÍAS!', big: true, off: [540, 300], from: once1T - 0.05, to: c[2] - 0.1 }), 110);
multi(tag({ text: 'GRAN BRETAÑA\n1752', big: true, off: [540, 300], from: granT - 0.1, to: c[4] - 0.1 }), 84);
multi(tag({ text: 'EUROPA:\nEN 1582', big: true, off: [540, 280], from: euroT - 0.1, to: c[5] - 0.15 }), 88);
multi(tag({ text: '6 DE ABRIL', big: true, off: [540, 300], from: seisT - 0.1, to: impT - 0.15 }), 96);
tag({ text: 'Vecino', at: () => head.n, off: [-30, -290], from: vecT, to: creerT + 0.6 });
tag({ text: 'Historiadores', at: () => head.hi0, off: [-60, -280], from: histT + 0.2, to: regT - 0.1 });
tag({ text: 'Astrónomo', at: () => head.a, off: [-120, -260], from: motT, to: chicoT - 0.15 });
tag({ text: 'Recaudador', at: () => head.cl, off: [-150, -260], from: c[13] + 0.2, to: notaT - 0.05 });

// ---------- sonidos ----------
sfx(0, 'whoosh', 0.25);
for (let i = 1; i < 11; i += 3) sfx(Math.max(0, T1(i)), 'tap', 0.3);
sfx(despT, 'boom', 0.35); sfx(catT, 'pop', 0.5);
sfx(desapT + 0.02, 'puff', 0.6);
sfx(leyT - 0.02, 'thud', 0.7); sfx(borroT + 0.75, 'thud', 0.5);
for (let i = 0; i < 5; i++) sfx(FLAG_T(i), 'tap', 0.35);
sfx(c[6] - 0.02, 'riser_to', 0.9); sfx(c[6] + 0.05, 'boom', 0.45);
sfx(once8T, 'clang', 0.4); sfx(largoT, 'pop', 0.5);
sfx(atrasT, 'tap', 0.5); sfx(finalT + 0.1, 'roll', 0.4);
for (let i = 0; i < 14; i += 3) sfx(CUBE_T(i) + 0.35, 'tap', 0.35);
sfx(c[13] - 0.02, 'riser_to', 0.9); sfx(c[13] + 0.03, 'boom', 0.4);
sfx(corr2T, 'clang', 0.4); sfx(impT, 'roll', 0.5);
for (let i = 0; i < 6; i += 2) sfx(T2(i), 'tap', 0.3);

// ---------- cuadro ----------
k.follow(t => t < c[2] || t >= c[15] ? head.h : t < c[3] ? head.n : t < c[5] ? head.l : t < c[8] ? (t >= c[6] ? head.hi0 : head.n) : t < c[13] ? head.a : head.cl);
k.run(t => {
  poseCuarto(t); poseCalle(t); poseParlamento(t); poseObs(t); poseOficina(t);
  if (!IN_BED(t) && !inR(t, c[2], c[3]) && !inR(t, c[5], c[8])) hero.root.visible = false;
  k.glyphAt(qMark2, head.h2, 0.36, 0.28, inR(t, cualqT - 0.1, c[11]) ? popIn(t, cualqT, c[11]) : 0, 0.15 * Math.sin(t * 5));
  const spOn = inR(t, seisT, c[14]) ? popIn(t, seisT + 0.05, c[14]) : 0;
  sparks.forEach((m, i) => k.glyphAt(m, pgAbr.position, [-0.45, 0.45, -0.38, 0.4][i], [0.35, 0.3, -0.35, -0.3][i], spOn * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.7)), t * 1.5 + i));
});
