// Episodio (misterios, lote 4): el lago Peigneur (Luisiana), 20-nov-1980. Una plataforma perfora en el lago, el taladro
// se traba, la plataforma se inclina, el agua gira; el capataz no lo cree; los obreros se van; la plataforma se hunde;
// un pescador escapa; el remolino se traga las barcazas y un pedazo del jardín; el lago queda vacío; el canal corre al
// revés y hace una cascada; chorros del agujero; el lago se llena con agua salada; las barcazas salen a flote; la mina
// de sal debajo; el terrón de azúcar; los mineros salen; todo por un agujerito. Decorados lado a lado en x:
//   0 LAGO (plataforma, remolino, barcazas, jardín)   40 CANAL (cascada y chorros)   80 CORTE (la mina, dibujo)
//   120 COCINA (el terrón de azúcar)   160 MINA (los mineros salen)
//
// Tomas (una cada 1,5-2,5 s; entre corchetes, lo que suma cada eslabón):
//  0.0  la plataforma inclinada en el remolino, el obrero agarrado     [cartel grande]
//  0.5  la caña del taladro con la chapa "36 cm"   2.9 se abre el plano: el lago baja   4.4 desde arriba
//  5.1  cara del obrero (?)   6.3 el embudo de agua
//  7.5  CORTE en el tiempo: la plataforma tranquila   8.4 el taladro se traba [chispas]   9.6 se inclina   11.1 el agua gira
// 12.7  el capataz (azul) se ríe   14.0 el obrero (naranja) mira el agua (!)
// 15.3  el remolino crece   16.9 corren a la lancha   18.0 la lancha se va       [los obreros se van]
// 19.1  la plataforma se hunde   20.4 la torre desaparece                        [la plataforma]
// 21.9  el pescador rema   23.2 salta a la orilla                                [el pescador]
// 24.5  las barcazas en fila al remolino   26.3 una se va   27.5 otra             [las barcazas]
// 28.7  el jardín   29.6 la orilla se parte   31.1 los árboles caen   32.3 cerca  [el jardín]
// 33.6  el lago vacío con el cráter   35.3 los dos en la orilla (?)
// 36.6  CANAL: el cartel "AL MAR" y el agua al revés   38.0 cerca                 [el canal al revés]
// 39.6  la cascada desde abajo   41.2 la regla "50 m"                             [la cascada]
// 43.2  chorros del cráter   44.8 la regla "+100 m"                              [los chorros]
// 46.2  LAGO: se llena   47.7 el obrero prueba el agua (salada)                  [agua salada]
// 49.1  lago lleno   50.2 una barcaza salta a flote   51.5 los dos (??)            [las barcazas vuelven]
// 52.7  CORTE de la tierra: lago y plataforma   54.3 baja la cámara   55.6 la mina [cartel]   56.6 perfora
// 58.0  el agua entra   59.2 COCINA: el terrón en el té   60.6 CORTE: el agujero crece
// 62.0  MINA: suben los mineros [cartel Luisiana · 1980]   63.9 festejan
// 65.6  LAGO hoy, como el cuadro 0 pero sin plataforma: el obrero con la caña de 36 cm   66.9 cerca
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('peigneur', { sky: [[0, '#4f9fe0'], [0.55, '#b5def5'], [1, '#fdf0d0']], light: { ambient: 1.6, sun: 1.9 } });
const { scene, c, at, END, sfx, tag } = k;
const LX = 0, KX = 40, MX = 80, AX = 120, NX = 160;
const HOLE = V(0, 0, -5);
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };

// ---------------- tiempos ----------------
const T = {
  agujerito: at('agujerito'), lago0: at('lago'), entero: at('entero'), horas: at('horas'),
  nadie: at('nadie', c[1]), agua1: at('agua', c[1]),
  taladro: at('taladro', c[2]), traba: at('traba', c[2]), plataf2: at('plataforma', c[2]), inclina: at('inclina', c[2]), agua2: at('agua', c[2]), girar: at('girar', c[2]),
  capataz: at('capataz', c[3]), lagos: at('lagos', c[3]), vacian: at('vacian', c[3]),
  remolino4: at('remolino', c[4]), crece: at('crece', c[4]), siete: at('siete', c[4]), abandonan: at('abandonan', c[4]),
  entera: at('entera', c[5]), hunde: at('hunde', c[5]),
  pescador: at('pescador', c[6]), orilla6: at('orilla', c[6]), botecito: at('botecito', c[6]),
  sigue: at('sigue', c[7]), traga: at('traga', c[7]), decena: at('decena', c[7]), detras: at('detras', c[7]),
  orilla8: at('orilla', c[8]), derrumba: at('derrumba', c[8]), jardin: at('jardin', c[8]), cae: at('cae', c[8]), arboles: at('arboles', c[8]),
  vacio: at('vacio', c[9]), raro: at('raro', c[9]),
  canal: at('canal', c[10]), mar: at('mar', c[10]), correr: at('correr', c[10]), reves: at('reves', c[10]),
  cascada: at('cascada', c[11]), cincuenta: at('cincuenta', c[11]),
  chorros: at('chorros', c[12]), cien: at('cien', c[12]),
  llenar: at('llenar', c[13]), salada: at('salada', c[13]),
  varias: at('varias', c[14]), flote: at('flote', c[14]), solas: at('solas', c[14]),
  hasta: at('hasta', c[15]), debajo: at('debajo', c[15]), mina: at('mina', c[15]), taladro15: at('taladro', c[15]), perforo: at('perforo', c[15]),
  agua16: at('agua', c[16]), terron: at('terron', c[16]), agujero16: at('agujero', c[16]), agrando: at('agrando', c[16]),
  mineros: at('mineros', c[17]), ninguna: at('ninguna', c[17]),
  todo: at('todo', c[18]), agujerito18: at('agujerito', c[18]), fondo: at('fondo', c[18]),
};
const RESET = c[2];                       // "Esa mañana": se vuelve al principio de la historia
const SWALLOW = [0, 1, 2, 3, 4, 5].map(i => T.traga - 0.4 + i * 0.62);   // cuándo se va cada barcaza (el remolcador primero)

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(5), puffD = k.puffs(6);
const qA = k.glyph('?', '#ffd23a', 0.42), qB = k.glyph('?', '#ffd23a', 0.42), bang = k.glyph('!', '#ffd23a', 0.48), bang2 = k.glyph('!', '#ffd23a', 0.42);
const sparks = Array.from({ length: 5 }, () => k.glyph('✦', '#fff1a8', 0.22));
const drops = Array.from({ length: 0 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), flat(0xeaf8ff)), 0.012); m.visible = false; scene.add(m); return m; });
const sweat = Array.from({ length: 2 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.008); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });

// =====================================================================================
// PERSONAJES (bandos: obreros de naranja con casco amarillo; el capataz de azul con casco blanco)
// =====================================================================================
function helmet(toon, color, lampOn = false) {
  const g = new THREE.Group(); g.rotation.x = -0.12; toon.head.add(g);
  g.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.34, 26, 14, 0, 2 * PI, 0, 1.25), flat(color)), 0.016));
  const brim = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 28), flat(color)), 0.012); brim.position.y = 0.1; brim.scale.z = 1.08; brim.position.z = 0.03; g.add(brim);
  const ridge = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.5), flat(color)), 0.01); ridge.position.y = 0.33; g.add(ridge);
  if (lampOn) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 14), flat(0xfff3a0)), 0.01); l.rotation.x = PI / 2; l.position.set(0, 0.24, 0.31); g.add(l); }
  return g;
}
const ORANGE = 0xf08a24;
const prota = makeToon({ shirt: ORANGE, hair: 0x3a2618, detail: ['collar', 'belt'], trim: 0xffd23a }); helmet(prota, 0xffd23a);
const obr2 = makeToon({ shirt: ORANGE, hair: 0xc98a3a, skin: 0xe9b88e, detail: ['collar', 'belt'], trim: 0xffd23a }); helmet(obr2, 0xffd23a);
const obr3 = makeToon({ shirt: ORANGE, hair: 0x23262d, skin: 0xc98a62, mustache: true, detail: ['collar', 'belt'], trim: 0xffd23a }); helmet(obr3, 0xffd23a);
const boss = makeToon({ shirt: 0x2f6bd0, hair: 0x6b4a2a, mustache: true, detail: ['buttons', 'badge', 'belt'] }); helmet(boss, 0xf4f4f4);
const fisher = makeToon({ shirt: 0x4f9a5a, hair: 0x9aa0a8, mustache: true, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['belt'] });
const miners = [0x7d8796, 0x6f7a8a, 0x8a8f99].map((sh, i) => { const m = makeToon({ shirt: sh, hair: [0x3a2618, 0x23262d, 0xc98a3a][i], skin: [0xf6d2ae, 0xc98a62, 0xe9b88e][i], mustache: i === 1, detail: ['belt'] }); helmet(m, 0x2f5aa8, true); return m; });
const gardener = makeToon({ shirt: 0x8a5a36, hair: 0x9aa0a8, skin: 0xe9b88e, hat: { type: 'boater', color: 0xf0d78a, band: 0x4f9a5a }, detail: ['apron'], trim: 0x4f9a5a });
[prota, obr2, obr3, boss, fisher, gardener, ...miners].forEach(t => scene.add(t.root));
const bino = new THREE.Group(); prota.head.add(bino); bino.position.set(0, 0.02, 0.36); bino.visible = false;
for (const sx of [-0.065, 0.065]) { const tb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.16, 14), flat(0x23262d)), 0.01); tb.rotation.x = PI / 2; tb.position.set(sx, 0, 0.04); bino.add(tb);
  const ln = new THREE.Mesh(new THREE.CircleGeometry(0.04, 14), basic(0x9fd0ea)); ln.position.set(sx, 0, 0.125); bino.add(ln); }
{ const br = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.05), flat(0x23262d)); br.position.z = 0.04; bino.add(br); }
const bang3 = k.glyph('!', '#ffd23a', 0.42), bangM = [0, 1, 2].map(() => k.glyph('!', '#ffd23a', 0.36));
const head = { p: V(0, 0, 0), b: V(0, 0, 0), f: V(0, 0, 0), o2: V(0, 0, 0), g: V(0, 0, 0), m: V(0, 0, 0) };

// =====================================================================================
// LAGO (x = 0): agua con agujero, remolino, lecho de barro, orillas, jardín
// =====================================================================================
const waterTex = canvasTex(512, 512, (g, W) => { g.fillStyle = '#3f93c8'; g.fillRect(0, 0, W, W); const r = rng(5);
  for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * W, l = 30 + r() * 60; g.strokeStyle = r() < 0.6 ? '#6fb8e2' : '#9fd4f0'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 8, x + l, y); g.stroke(); } });
waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping; waterTex.repeat.set(10, 10);
const waterMat = new THREE.MeshLambertMaterial({ map: waterTex, side: THREE.DoubleSide });
const water = new THREE.Mesh(new THREE.RingGeometry(0.02, 34, 72, 1), waterMat); water.rotation.x = -PI / 2; water.receiveShadow = true; scene.add(water);
let ringR = 0.02;
function setRing(r) { if (Math.abs(r - ringR) < 0.01) return; ringR = r; water.geometry.dispose(); water.geometry = new THREE.RingGeometry(Math.max(r, 0.02), 34, 72, 1); }
// remolino: brazos de espuma sobre el agua + embudo con rayas que giran
const swirlTex = canvasTex(512, 512, (g, W) => { g.clearRect(0, 0, W, W); g.translate(W / 2, W / 2);
  for (let a = 0; a < 7; a++) { g.save(); g.rotate(a * 2 * PI / 7); g.strokeStyle = a % 2 ? 'rgba(255,255,255,0.85)' : 'rgba(210,240,255,0.8)'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i <= 30; i++) { const u = i / 30, r = W * (0.5 - 0.15 * u), th = u * 1.6; const x = r * Math.cos(th), y = r * Math.sin(th); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); } });
const swirlG = new THREE.Group(); scene.add(swirlG);
const swirl = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ map: swirlTex, transparent: true, depthWrite: false })); swirl.rotation.x = -PI / 2; swirlG.add(swirl);
const funTex = canvasTex(512, 256, (g, W, H) => { g.fillStyle = '#2f7fb4'; g.fillRect(0, 0, W, H); for (let i = -4; i < 12; i++) { g.fillStyle = i % 2 ? '#1f5f8f' : '#5aa8d8'; g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 40, 0); g.lineTo(i * 64 + 140, H); g.lineTo(i * 64 + 100, H); g.fill(); } });
funTex.wrapS = THREE.RepeatWrapping; funTex.repeat.set(3, 1);
const funnel = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.05, 1, 56, 1, true), new THREE.MeshBasicMaterial({ map: funTex, side: THREE.DoubleSide })); scene.add(funnel);
const funnelCore = new THREE.Mesh(new THREE.CircleGeometry(1, 30), basic(0x0e2a40)); funnelCore.rotation.x = -PI / 2; scene.add(funnelCore);
// lecho de barro (con agujero) y cráter
const mudTex = canvasTex(512, 512, (g, W) => { g.fillStyle = '#7d6446'; g.fillRect(0, 0, W, W); const r = rng(9); for (let i = 0; i < 220; i++) { g.fillStyle = r() < 0.5 ? '#6a523a' : '#93785a'; g.beginPath(); g.ellipse(r() * W, r() * W, 6 + r() * 22, 3 + r() * 8, 0, 0, 7); g.fill(); } });
mudTex.wrapS = mudTex.wrapT = THREE.RepeatWrapping; mudTex.repeat.set(8, 8);
const BEDY = -2.6, PIT = 3.0;
{ const bed = new THREE.Mesh(new THREE.RingGeometry(PIT, 34, 64, 1), new THREE.MeshLambertMaterial({ map: mudTex })); bed.rotation.x = -PI / 2; bed.position.set(HOLE.x, BEDY, HOLE.z); bed.receiveShadow = true; scene.add(bed); }
const crater = new THREE.Mesh(new THREE.CylinderGeometry(PIT, 0.4, 3.2, 48, 1, true), new THREE.MeshLambertMaterial({ map: mudTex, side: THREE.DoubleSide, color: 0xb8a088 })); crater.position.set(HOLE.x, BEDY - 1.6, HOLE.z); scene.add(crater);
const craterDark = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), basic(0x1e1428)); craterDark.rotation.x = -PI / 2; craterDark.position.set(HOLE.x, BEDY - 3.15, HOLE.z); scene.add(craterDark);
// orilla de adelante (pasto + barranca de barro) y de atrás (el jardín)
const grassT = () => tex.grass({ base: '#7fbf55' }, 14, 6);
surface(scene, grassT(), 44, 12, LX, 0.25, 8.5, true);
{ const slope = new THREE.Mesh(new THREE.PlaneGeometry(44, 4.2), new THREE.MeshLambertMaterial({ map: mudTex })); slope.position.set(LX, (0.25 + BEDY) / 2, 1.0); slope.rotation.x = Math.atan2(3.0, 0.25 - BEDY); slope.material.side = THREE.DoubleSide; slope.receiveShadow = true; scene.add(slope); }
k.plane(scene, INK, 44, 0.06, LX, 0.26, 2.5, true);
surface(scene, grassT(), 44, 22, LX, 0.25, -21.5, true);
{ const bank = new THREE.Mesh(new THREE.PlaneGeometry(44, 2.95), new THREE.MeshLambertMaterial({ map: mudTex })); bank.position.set(LX, (0.25 + BEDY) / 2, -10.5); scene.add(bank); }
k.plane(scene, INK, 44, 0.06, LX, 0.26, -10.5, true);
k.cloud(LX - 3, 7.5, -22, 1.4); k.cloud(LX + 3.5, 9.2, -22, 1.1);
k.birds([[LX - 2, 6.2, 0], [LX - 2, 7.0, 6], [LX - 2, 5.6, 11]], -15);
/** Roble con barba de musgo gris (típico de Luisiana). */
function oak(parent, x, z, s = 1, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  block(g, 0x6a4a2a, -0.12, 0.12, 0, 1.4, 0.12, -0.12, 0.016);
  const r = rng(seed);
  for (const [dx, dy, rr] of [[0, 1.85, 0.75], [-0.65, 1.6, 0.55], [0.65, 1.62, 0.58], [0.1, 2.3, 0.55]]) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(rr, 16, 12), flat(0x4f8a3f)), 0.022); m.scale.y = 0.75; m.position.set(dx, dy, 0); g.add(m); }
  for (let i = 0; i < 6; i++) { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 6), flat(0xb8c2a8)), 0.008); m.rotation.x = PI; m.position.set(-0.9 + r() * 1.8, 1.25 + r() * 0.15, 0.25 + r() * 0.2); g.add(m); }
  return g;
}
for (const [x, z, s, sd] of [[-4.2, -14, 1.3, 2], [-3.4, -17, 1.1, 3], [3.4, -14.5, 1.4, 4], [5.6, -13, 1.0, 5], [-6, -12.6, 1.2, 6], [4.2, -17, 1.2, 7]]) k.tree(x, z, { h: 2.6 * s, leaf: 0x4f8a3f });
oak(scene, -2.6, -12.6, 1.0, 11); oak(scene, 2.8, -12.4, 1.0, 12);
const gardenSign = new THREE.Group(); gardenSign.position.set(-0.85, 0.25, -11.0); scene.add(gardenSign);
{ block(gardenSign, 0x7a4b2a, -0.5, -0.43, 0, 1.15, 0.04, -0.04, 0.01); block(gardenSign, 0x7a4b2a, 0.43, 0.5, 0, 1.15, 0.04, -0.04, 0.01);
  const s = k.sign('JARDÍN BOTÁNICO', 1.1, 0.26, { bg: '#f4efe0', fg: '#2f6a3a' }); s.position.set(0, 1.2, 0.05); gardenSign.add(s); }
// pedazo de orilla que se derrumba: tierra, dos robles, glorieta y canteros
const chunk = new THREE.Group(); scene.add(chunk);
{ block(chunk, 0x7a5a3a, -1.9, 1.9, -1.4, 0, 0, -1.8, 0.02);
  const top = surface(chunk, grassT(), 3.8, 1.8, 0, 0.003, -0.9, true); top.material.map.repeat.set(2, 1);
  oak(chunk, -1.1, -0.9, 0.8, 21); oak(chunk, 1.15, -1.0, 0.75, 22);
  const gz = new THREE.Group(); gz.position.set(0.1, 0, -0.9); chunk.add(gz);
  for (const [x, z] of [[-0.35, -0.3], [0.35, -0.3], [-0.35, 0.3], [0.35, 0.3]]) { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8), flat(0xffffff)), 0.008); p.position.set(x, 0.45, z); gz.add(p); }
  const roof = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.42, 8), flat(0xc8443a)), 0.015); roof.position.y = 1.1; gz.add(roof);
  const fl = [0xe04a6a, 0xffd23a, 0xf08ad0, 0xffffff];
  for (let i = 0; i < 10; i++) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), flat(fl[i % 4])), 0.008); m.position.set(-1.6 + i * 0.36, 0.07, -0.25 - (i % 2) * 0.15); chunk.add(m); } }
const CHUNK0 = V(0, 0.25, -10.5);
const crackM = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.14), basic(0x1e1428)); crackM.rotation.x = -PI / 2; crackM.position.set(0, 0.262, -12.35); scene.add(crackM);

// ---------------- la plataforma ----------------
const rig = new THREE.Group(); scene.add(rig);
const DECK = 0.5;
block(rig, 0x5d6f86, -1.75, 1.75, -0.4, 0.38, 1.05, -1.05, 0.02);                       // pontón
plane0(rig, 0xd6453a, 3.5, 0.09, 0, 0.18, 1.06);
surface(rig, tex.planks({ base: '#9aa3ad', line: '#6c7682', n: 8 }, 3, 2), 3.5, 2.1, 0, 0.4, 0, true);
block(rig, 0x8a96a5, -1.75, 1.75, 0.38, 0.46, 1.05, -1.05, 0.012);
for (let x = -1.65; x <= 1.66; x += 0.33) block(rig, 0xffd23a, x - 0.02, x + 0.02, DECK, DECK + 0.45, 1.0, 0.96, 0.006);
block(rig, 0xffd23a, -1.7, 1.7, DECK + 0.42, DECK + 0.47, 1.0, 0.96, 0.006);
// torre de perforación (enrejado)
const DER = V(-0.85, DECK, -0.45), DH = 2.9;
const derrick = new THREE.Group(); derrick.position.copy(DER); rig.add(derrick);
{ const legs = [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]];
  const top = 0.12, mk = (a, b, r = 0.03) => { const d = tmp.copy(b).sub(a), m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), flat(0xd8463a)), 0.008); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); derrick.add(m); };
  for (const [x, z] of legs) mk(V(x, 0, z), V(x * top / 0.42, DH, z * top / 0.42), 0.04);
  for (let i = 0; i < 5; i++) { const y0 = i * DH / 5, y1 = (i + 1) * DH / 5, w0 = lerp(0.42, top, y0 / DH), w1 = lerp(0.42, top, y1 / DH);
    mk(V(-w0, y0, w0), V(w1, y1, w1), 0.018); mk(V(w0, y0, w0), V(-w1, y1, w1), 0.018); mk(V(-w1, y1, w1), V(w1, y1, w1), 0.02);
    mk(V(w0, y0, -w0), V(w1, y1, w1), 0.018); mk(V(-w0, y0, -w0), V(-w1, y1, w1), 0.018); }
  const crown = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.4), flat(0x3a3f4d)), 0.012); crown.position.y = DH + 0.07; derrick.add(crown); }
// caña del taladro y su mesa
const pipe = new THREE.Group(); pipe.position.set(DER.x, 0, DER.z); rig.add(pipe);
{ const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.4, 14), flat(0x9aa3ad)), 0.012); p.position.y = 0.2; pipe.add(p);
  for (let y = -2; y < 2.8; y += 0.75) { const j = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14), flat(0x6c7682)), 0.008); j.position.y = y; pipe.add(j); } }
const table = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 22), flat(0x3a3f4d)), 0.012); table.position.set(DER.x, DECK + 0.05, DER.z); rig.add(table);
{ const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.11, 0.06), basic(0xffd23a)); table.add(stripe); }
const chapa = k.sign('36 cm', 0.5, 0.2, { bg: '#ffd23a' }); chapa.position.set(DER.x, DECK + 1.15, DER.z + 0.5); rig.add(chapa);
// palanca del freno
const lever = new THREE.Group(); lever.position.set(DER.x + 0.62, DECK, DER.z + 0.55); rig.add(lever);
{ block(lever, 0x3a3f4d, -0.12, 0.12, 0, 0.55, 0.12, -0.12, 0.012); const arm = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), flat(0x23262d)), 0.006); arm.position.set(0, 0.8, 0); lever.add(arm);
  const knob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(0xd6453a)), 0.008); knob.position.y = 1.05; lever.add(knob); lever.userData.arm = [arm, knob]; }
// casilla con el cartel
block(rig, 0xf4f1e8, 0.55, 1.6, DECK, DECK + 1.05, -0.25, -0.95, 0.016);
block(rig, 0x3a3f4d, 0.5, 1.65, DECK + 1.05, DECK + 1.13, -0.2, -1.0, 0.012);
{ const s = k.sign('TEXACO', 0.95, 0.28, { bg: '#d6453a', fg: '#ffffff' }); s.position.set(1.075, DECK + 0.78, -0.24); rig.add(s);
  const win2 = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.22), basic(0x9fd0ea)); win2.position.set(1.075, DECK + 0.4, -0.245); rig.add(win2); }
// lancha de los obreros
const crewBoat = new THREE.Group(); scene.add(crewBoat);
block(crewBoat, 0xf4f1e8, -1.1, 1.8, -0.25, 0.22, 0.5, -0.5, 0.016); block(crewBoat, 0xd6453a, -1.12, 1.82, -0.05, 0.05, 0.52, -0.52, 0.01);
block(crewBoat, 0x3a3f4d, 1.5, 1.8, 0.22, 0.6, 0.3, -0.3, 0.012);
const wake = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.22, 14), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; scene.add(m); return m; });
// barcazas (y el remolcador)
function barge(i) {
  const g = new THREE.Group(); scene.add(g);
  if (i === 0) { block(g, 0x2f5a8a, -0.6, 0.6, -0.2, 0.25, 0.32, -0.32, 0.014); block(g, 0xf4f1e8, -0.3, 0.25, 0.25, 0.7, 0.24, -0.24, 0.012); block(g, 0x23262d, 0.0, 0.12, 0.7, 0.95, 0.06, -0.06, 0.008); }
  else { block(g, [0xa8553a, 0x8a4a3a, 0xb5654a][i % 3], -0.85, 0.85, -0.2, 0.22, 0.38, -0.38, 0.014); block(g, 0x23262d, -0.86, 0.86, 0.2, 0.25, 0.39, -0.39, 0.008);
    for (const x of [-0.45, 0.05, 0.5]) block(g, [0xd9b23a, 0x6aa0b8, 0x9aa3ad][(i + Math.round(x * 4) + 9) % 3], x - 0.18, x + 0.18, 0.25, 0.5, 0.2, -0.2, 0.01); }
  return g;
}
const barges = [0, 1, 2, 3, 4, 5].map(barge);
const PARK = [[3.4, -2.6], [4.8, -3.2], [6.1, -2.4], [4.3, -1.7], [6.0, -3.9], [7.3, -2.9]];
const POP = [[-0.9, -3.8], [1.0, -3.3], [1.3, -1.8], [0.5, -5.6]];
// bote del pescador (con remos)
const rowboat = new THREE.Group(); scene.add(rowboat);
{ block(rowboat, 0x9a6638, -0.75, 0.75, -0.12, 0.16, 0.34, -0.34, 0.014); block(rowboat, 0x7a4b2a, -0.7, 0.7, 0.12, 0.16, 0.3, -0.3, 0.008);
  const oars = []; for (const s of [-1, 1]) { const o = new THREE.Group(); o.position.set(-0.05, 0.2, s * 0.32); rowboat.add(o);
    const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 6), flat(0xd9b070)), 0.006); sh.rotation.x = PI / 2; sh.position.z = s * 0.4; o.add(sh); oars.push(o); }
  rowboat.userData.oars = oars; }
// el pedazo de caño de 36 cm para el final
const bit = new THREE.Group(); scene.add(bit);
{ const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 20), flat(0x9aa3ad)), 0.012); bit.add(p);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), basic(0x23262d)); hole.rotation.x = -PI / 2; hole.position.y = 0.215; bit.add(hole);
  const s = k.sign('36 cm', 0.42, 0.17, { bg: '#ffd23a' }); s.position.set(0, 0, 0.19); bit.add(s); }

// =====================================================================================
// CANAL (x = 40): canal que llega a una barranca; abajo el lecho vacío con el cráter
// =====================================================================================
const KB = -6;                                     // fondo del lago vacío, visto desde el canal
surface(scene, grassT(), 30, 20, KX, 0, -10, true);
for (const s of [-1, 1]) k.plane(scene, INK, 0.07, 20, KX + s * 0.82, 0.02, -10, true);
const canalTex = canvasTex(256, 512, (g, W, H) => { g.fillStyle = '#3f93c8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9f0ff'; g.lineWidth = 12; g.lineCap = 'round';
  for (let j = 0; j < 4; j++) { const y = j * H / 4 + 40; g.beginPath(); g.moveTo(W * 0.25, y); g.lineTo(W * 0.5, y + 60); g.lineTo(W * 0.75, y); g.stroke(); } });
canalTex.wrapS = canalTex.wrapT = THREE.RepeatWrapping; canalTex.repeat.set(1, 6);
const canalW = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 20), new THREE.MeshBasicMaterial({ map: canalTex })); canalW.rotation.x = -PI / 2; canalW.position.set(KX, 0.012, -10); scene.add(canalW);
// barranca: pared de barro, cascada y lecho
{ const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, -KB), new THREE.MeshLambertMaterial({ map: mudTex })); wall.position.set(KX, KB / 2, 0); wall.receiveShadow = true; scene.add(wall);
  k.plane(scene, INK, 30, 0.06, KX, 0.01, 0.01); }
const kbed = surface(scene, mudTex.clone(), 30, 20, KX, KB, 10, true); kbed.material.map.repeat.set(6, 4); kbed.material.map.needsUpdate = true;
const fallTex = canvasTex(128, 512, (g, W, H) => { g.fillStyle = '#5aaee0'; g.fillRect(0, 0, W, H); const r = rng(4); for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? '#e8f7ff' : '#9fd4f0'; g.fillRect(r() * W, r() * H, 8 + r() * 10, 50 + r() * 80); } });
fallTex.wrapS = fallTex.wrapT = THREE.RepeatWrapping; fallTex.repeat.set(1, 2);
const fall = new THREE.Mesh(new THREE.PlaneGeometry(1.5, -KB), new THREE.MeshBasicMaterial({ map: fallTex })); fall.position.set(KX, KB / 2, 0.08); scene.add(fall);
const foam = Array.from({ length: 7 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), flat(0xf4fbff)), 0.012); m.userData.k = i * 0.7; scene.add(m); return m; });
const pool = new THREE.Mesh(new THREE.CircleGeometry(2.2, 30), new THREE.MeshLambertMaterial({ color: 0x4f9fd0 })); pool.rotation.x = -PI / 2; pool.scale.y = 0.6; pool.position.set(KX, KB + 0.02, 1.6); scene.add(pool);
// regla de 50 m al lado de la cascada
const ruler = new THREE.Group(); ruler.position.set(KX + 1.5, 0, 0.25); scene.add(ruler);
for (let i = 0; i < 6; i++) block(ruler, i % 2 ? 0xffffff : 0xd6453a, -0.06, 0.06, KB + i, KB + i + 1, 0.06, -0.06, 0.008);
{ const s = k.sign('50 m', 0.62, 0.28, { bg: '#ffd23a' }); s.position.set(0, KB / 2, 0.1); ruler.add(s); }
// cráter en el lecho, chorros y su regla
const GEY = V(KX - 1.6, KB, 3.6);
{ const pit = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), basic(0x2a2018)); pit.rotation.x = -PI / 2; pit.scale.y = 0.6; pit.position.set(GEY.x, KB + 0.03, GEY.z); scene.add(pit); }
const geysers = [0, 1, 2].map(i => { const g = new THREE.Group(); g.position.set(GEY.x + (i - 1) * 0.55, KB, GEY.z + (i === 1 ? -0.2 : 0.1)); scene.add(g);
  const col = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 1, 12), flat(0x8fd0f2)), 0.014); col.position.y = 0.5; g.add(col);
  const top = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), flat(0xf4fbff)), 0.014); top.scale.y = 0.7; g.add(top); g.userData = { col, top, h: [7.6, 10.5, 8.6][i], d: i * 0.18 }; return g; });
const gRuler = new THREE.Group(); gRuler.position.set(GEY.x + 1.25, KB, GEY.z); scene.add(gRuler);
for (let i = 0; i < 11; i++) block(gRuler, i % 2 ? 0xffffff : 0xd6453a, -0.06, 0.06, i, i + 1, 0.06, -0.06, 0.008);
{ const s = k.sign('+100 m', 0.8, 0.32, { bg: '#ffd23a' }); s.position.set(0, 10.4, 0.1); gRuler.add(s); }
// cartel "AL MAR" con flecha (apunta hacia atrás) y obrero
const seaSign = new THREE.Group(); seaSign.position.set(KX - 1.9, 0, -1.9); scene.add(seaSign);
{ block(seaSign, 0x7a4b2a, -0.04, 0.04, 0, 1.95, 0.04, -0.04, 0.01);
  const p = picture(seaSign, 0.95, 0.62, 0, 1.45, 0.05, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.fillRect(8, 8, W - 16, H - 16);
    g.fillStyle = '#2f6bd0'; g.font = '800 58px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AL MAR', W / 2, H * 0.68);
    g.beginPath(); g.moveTo(W / 2, 14); g.lineTo(W / 2 + 34, 58); g.lineTo(W / 2 + 13, 58); g.lineTo(W / 2 + 13, 82); g.lineTo(W / 2 - 13, 82); g.lineTo(W / 2 - 13, 58); g.lineTo(W / 2 - 34, 58); g.closePath(); g.fillStyle = '#d6453a'; g.fill(); }, 256); p.position.y = 2.2; }
for (const [x, z, s] of [[KX - 3.4, -4, 1.2], [KX + 3.2, -5, 1.3], [KX + 2.4, -9, 1.1], [KX - 2.8, -10, 1.2]]) k.tree(x, z, { h: 2.6 * s, leaf: 0x4f8a3f });
k.cloud(KX - 2.5, 6.8, -18, 1.2); k.cloud(KX + 3, 8.4, -18, 1.0);

// =====================================================================================
// CORTE (x = 80): la tierra cortada, dibujada en un canvas que se repinta
// =====================================================================================
const CW = 768, CH = 1536, PXM = 96, CTOP = 2, CXL = MX - 4;
const cutCv = document.createElement('canvas'); cutCv.width = CW; cutCv.height = CH; const cg = cutCv.getContext('2d');
const cutTex = new THREE.CanvasTexture(cutCv); cutTex.colorSpace = THREE.SRGBColorSpace; cutTex.anisotropy = 8;
const cut = new THREE.Mesh(new THREE.PlaneGeometry(8, 16), new THREE.MeshBasicMaterial({ map: cutTex })); cut.position.set(MX, CTOP - 8, -2); scene.add(cut);
const px = x => (x - CXL) * PXM, py = y => (CTOP - y) * PXM;
const PIPEX = MX - 0.6;
function paintCut(s) {
  const g = cg, W = CW, H = CH, r = rng(3);
  g.clearRect(0, 0, W, H);
  // cielo
  let gr = g.createLinearGradient(0, 0, 0, py(0)); gr.addColorStop(0, '#8fcaf0'); gr.addColorStop(1, '#e8f6ff'); g.fillStyle = gr; g.fillRect(0, 0, W, py(0));
  // capas de tierra
  g.fillStyle = '#b58f5f'; g.fillRect(0, py(-0.6), W, H);
  g.strokeStyle = '#9a7648'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { const y = py(-1.4 - i * 0.45); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 64) g.lineTo(x, y + 10 * Math.sin(x * 0.02 + i)); g.stroke(); }
  // domo de sal
  g.fillStyle = '#dfe6ee'; g.beginPath(); g.moveTo(-20, H); g.lineTo(-20, py(-6)); g.bezierCurveTo(px(MX - 3.2), py(-3.2), px(MX + 3.2), py(-3.2), W + 20, py(-6)); g.lineTo(W + 20, H); g.fill();
  g.strokeStyle = '#a3b4c8'; g.lineWidth = 5; for (let i = 0; i < 40; i++) { const x = r() * W, y = py(-4.5) + r() * (H - py(-4.5)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26, y + 14); g.lineTo(x + 10, y + 34); g.stroke(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.beginPath(); g.moveTo(-20, py(-6)); g.bezierCurveTo(px(MX - 3.2), py(-3.2), px(MX + 3.2), py(-3.2), W + 20, py(-6)); g.stroke();
  // galerías de la mina
  const room = (y0, y1, wet) => { g.fillStyle = '#3a3346'; g.fillRect(px(MX - 3.4), py(y0), px(MX + 3.4) - px(MX - 3.4), py(y1) - py(y0));
    if (wet > 0) { g.fillStyle = '#3f93c8'; const top = lerp(y1, y0, wet); g.fillRect(px(MX - 3.4), py(top), px(MX + 3.4) - px(MX - 3.4), py(y1) - py(top)); }
    g.fillStyle = '#dfe6ee'; for (let x = MX - 3.0; x < MX + 3.3; x += 2.0) { g.fillRect(px(x), py(y0), 0.3 * PXM, py(y1) - py(y0)); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.strokeRect(px(x), py(y0), 0.3 * PXM, py(y1) - py(y0)); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(px(MX - 3.4), py(y0), px(MX + 3.4) - px(MX - 3.4), py(y1) - py(y0)); };
  room(-7.4, -9.6, s.fill); room(-11.2, -12.5, s.fill2);
  // el agujero que se agranda (agua que baja por la caña)
  if (s.hole > 0.01) { const hw = s.hole * PXM, x = px(PIPEX); g.fillStyle = '#3f93c8';
    g.beginPath(); g.moveTo(x - hw * 1.8, py(-0.6)); g.lineTo(x + hw * 1.8, py(-0.6)); g.lineTo(x + hw * 0.9, py(-3.5)); g.lineTo(x + hw * 0.7, py(-7.4)); g.lineTo(x - hw * 0.7, py(-7.4)); g.lineTo(x - hw * 0.9, py(-3.5)); g.closePath(); g.fill();
    g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = 'rgba(220,245,255,0.9)'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { const y = py(-0.8) + ((s.time * 220 + i * 120) % (py(-7.4) - py(-0.8))); g.beginPath(); g.moveTo(x - hw * 0.4, y); g.lineTo(x, y + 30); g.lineTo(x + hw * 0.4, y); g.stroke(); } }
  // lago (3 m) y su fondo
  const lk = s.lake; g.fillStyle = '#3f93c8'; g.fillRect(0, py(lk), W, py(-0.6) - py(lk));
  g.strokeStyle = '#9fd4f0'; g.lineWidth = 5; for (let i = 0; i < 9; i++) { const x = (i * 97 + s.time * 30) % W; g.beginPath(); g.moveTo(x, py(lk) + 14); g.lineTo(x + 40, py(lk) + 14); g.stroke(); }
  g.fillStyle = '#7d6446'; g.fillRect(0, py(-0.6), W, 12);
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, py(lk)); g.lineTo(W, py(lk)); g.stroke();
  // plataforma dibujada y caña
  const tip = s.drill;
  g.fillStyle = '#9aa3ad'; g.fillRect(px(PIPEX) - 9, py(1.5), 18, py(tip) - py(1.5)); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.strokeRect(px(PIPEX) - 9, py(1.5), 18, py(tip) - py(1.5));
  g.fillStyle = '#5d6f86'; g.fillRect(px(PIPEX - 1.1), py(lk + 0.35), 2.4 * PXM, 0.35 * PXM); g.strokeRect(px(PIPEX - 1.1), py(lk + 0.35), 2.4 * PXM, 0.35 * PXM);
  g.strokeStyle = '#d8463a'; g.lineWidth = 7; g.beginPath(); g.moveTo(px(PIPEX - 0.5), py(lk + 0.35)); g.lineTo(px(PIPEX), py(1.75)); g.lineTo(px(PIPEX + 0.5), py(lk + 0.35)); g.stroke();
  g.fillStyle = '#f4f1e8'; g.fillRect(px(PIPEX + 0.55), py(lk + 1.0), 0.65 * PXM, 0.65 * PXM); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.strokeRect(px(PIPEX + 0.55), py(lk + 1.0), 0.65 * PXM, 0.65 * PXM);
  // punta del taladro
  g.fillStyle = '#3a3f4d'; g.beginPath(); g.moveTo(px(PIPEX) - 14, py(tip)); g.lineTo(px(PIPEX) + 14, py(tip)); g.lineTo(px(PIPEX), py(tip) + 26); g.closePath(); g.fill();
  // profundidad
  const LXr = px(MX + 0.35); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(LXr, py(-0.6)); g.lineTo(LXr, py(-7.3)); g.stroke();
  for (const y of [-0.6, -7.3]) { g.beginPath(); g.moveTo(LXr - 22, py(y)); g.lineTo(LXr + 22, py(y)); g.stroke(); }
  g.fillStyle = '#1e1428'; g.fillRect(LXr - 72, py(-4.0) - 28, 144, 56); g.fillStyle = '#ffd23a'; g.font = '800 38px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('400 m', LXr, py(-4.0) + 2);
  g.fillStyle = '#1e1428'; g.font = '800 46px Montserrat'; g.fillText('SAL', px(MX - 0.15), py(-10.4));
    cutTex.needsUpdate = true;
}

// =====================================================================================
// COCINA (x = 120): el té y el terrón
// =====================================================================================
surface(scene, tex.tiles({ base: '#dfeff0', line: '#a9c2c6', n: 6 }, 8, 4), 16, 8, AX, 4, -1.6);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527' }, 6, 4), 16, 10, AX, 0.001, 2, true);
picture(scene, 1.0, 0.9, AX - 1.1, 1.9, -1.58, (g, W, H) => { g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#7fbf55'; g.fillRect(0, H * 0.7, W, H * 0.3); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(2, 2, W - 4, H - 4); });
block(scene, 0xc8553d, AX - 0.85, AX + 0.85, 0.74, 0.82, 0.45, -0.55, 0.016);
block(scene, 0x7a4b2a, AX - 0.78, AX - 0.7, 0, 0.74, 0.38, 0.3, 0.01); block(scene, 0x7a4b2a, AX + 0.7, AX + 0.78, 0, 0.74, 0.38, 0.3, 0.01);
const CUP = V(AX + 0.3, 0.82, -0.2);
{ const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.2, 20, 1, true), flat(0xffffff, { side: THREE.DoubleSide })), 0.012); cup.position.set(CUP.x, CUP.y + 0.1, CUP.z); scene.add(cup);
  const hd = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 14), flat(0xffffff)), 0.006); hd.position.set(CUP.x + 0.13, CUP.y + 0.1, CUP.z); scene.add(hd);
  const sau = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.02, 22), flat(0xffffff)), 0.008); sau.position.set(CUP.x, CUP.y + 0.01, CUP.z); scene.add(sau);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.115, 20), basic(0xa8642a)); tea.rotation.x = -PI / 2; tea.position.set(CUP.x, CUP.y + 0.17, CUP.z); scene.add(tea);
  const box = new THREE.Group(); box.position.set(AX - 0.32, CUP.y, 0.05); scene.add(box); block(box, 0xf4f1e8, -0.16, 0.16, 0, 0.3, 0.1, -0.1, 0.01);
  const s = k.sign('AZÚCAR', 0.3, 0.12, { bg: '#ffffff', fg: '#2f6bd0' }); s.position.set(0, 0.17, 0.105); box.add(s);
  const steam = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); scene.add(m); steam.push(m); } CUP.steam = steam; }
const cube = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), flat(0xffffff)), 0.01); scene.add(cube);
const teaSwirl = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.1, 20, 1, 0, 4), new THREE.MeshBasicMaterial({ color: 0xd9a06a, transparent: true })); teaSwirl.rotation.x = -PI / 2; teaSwirl.position.set(CUP.x, CUP.y + 0.172, CUP.z); scene.add(teaSwirl);

// =====================================================================================
// MINA (x = 160): edificio, castillete y la jaula del ascensor
// =====================================================================================
surface(scene, tex.cobble({ base: '#cfc6b0', line: '#a89e86' }, 12, 8), 30, 20, NX, 0.001, 0, true);
picture(scene, 9, 4.2, NX - 0.5, 2.1, -3.2, (g, W, H) => { g.fillStyle = '#c9b48a'; g.fillRect(0, 0, W, H); g.fillStyle = '#b39e76'; for (let i = 0; i < 60; i++) g.fillRect((i * 97) % W, (i * 53) % H, 40, 12);
  g.fillStyle = '#6d7890'; g.fillRect(0, 0, W, H * 0.12); for (let i = 0; i < 6; i++) { const x = W * (0.07 + i * 0.16); g.fillStyle = '#5b7fa8'; g.fillRect(x, H * 0.25, W * 0.07, H * 0.22); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.strokeRect(x, H * 0.25, W * 0.07, H * 0.22); }
  g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 512);
{ const s = k.sign('DIAMOND CRYSTAL', 1.9, 0.36, { bg: '#ffffff', fg: '#2f5aa8' }); s.position.set(NX - 0.35, 2.75, -3.15); scene.add(s); }
const HF = V(NX + 0.9, 0, -1.8);
{ const mk = (a, b, r = 0.05) => { const d = tmp.copy(b).sub(a), m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), flat(0x5d6f86)), 0.01); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); scene.add(m); };
  for (const s of [-1, 1]) { mk(V(HF.x + s * 0.8, 0, HF.z), V(HF.x + s * 0.12, 4.2, HF.z)); for (let i = 1; i < 4; i++) { const y = i * 1.05; mk(V(HF.x - lerp(0.8, 0.12, y / 4.2), y, HF.z), V(HF.x + lerp(0.8, 0.12, y / 4.2), y, HF.z), 0.03); } }
  const wheelM = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 24), flat(0x3a3f4d)), 0.012); wheelM.position.set(HF.x, 4.35, HF.z + 0.05); scene.add(wheelM); HF.wheel = wheelM;
  for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.8, 0.03), INK); sp.rotation.z = i * PI / 4; wheelM.add(sp); } }
const pit = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), basic(0x1e1428)); pit.rotation.x = -PI / 2; pit.position.set(HF.x, 0.005, HF.z + 0.2); scene.add(pit);
const cage = new THREE.Group(); scene.add(cage);
{ block(cage, 0x8a96a5, -0.6, 0.6, 0, 0.08, 0.5, -0.5, 0.012); block(cage, 0x8a96a5, -0.6, 0.6, 2.1, 2.18, 0.5, -0.5, 0.012);
  for (const x of [-0.58, 0.58]) block(cage, 0x5d6f86, x - 0.03, x + 0.03, 0, 2.1, 0.5, 0.44, 0.008);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.2, 6), INK); rope.position.y = 3.25; cage.add(rope); }
const gate = new THREE.Group(); cage.add(gate);
for (let i = 0; i < 5; i++) block(gate, 0x3a3f4d, -0.55 + i * 0.26, -0.52 + i * 0.26, 0.08, 2.1, 0.52, 0.5, 0.006);

// =====================================================================================
// ESTADO DEL LAGO EN EL TIEMPO
// =====================================================================================
function lakeState(t) {
  if (t < RESET) {                                // gancho: la plataforma ya cayéndose al remolino
    const d = prog(t, T.lago0 - 0.1, T.horas + 0.3);
    return { R: lerp(2.4, 2.9, d), WL: lerp(-0.2, -0.8, d), tilt: 0.2, sink: -0.15, spin: 2.2 };
  }
  if (t >= c[13] - 0.05 && t < c[18]) {             // se llena otra vez
    return { R: 0, WL: t < c[14] ? lerp(BEDY - 0.1, 0, prog(t, c[13] + 0.1, T.salada - 0.1)) : 0, tilt: 0, sink: -9, spin: 0, refill: true };
  }
  if (t >= c[18]) return { R: 0, WL: 0, tilt: 0, sink: -9, spin: 0, refill: true };
  let R = 0;
  R = lerp(0, 1.0, prog(t, T.agua2, T.girar + 0.3));
  R = lerp(R, 2.2, prog(t, T.crece - 0.3, T.crece + 0.7));
  R = lerp(R, 2.7, prog(t, c[6], c[7]));
  R = lerp(R, 3.0, prog(t, c[7], c[9]));
  let WL = lerp(0, -0.4, prog(t, c[4], c[7])); WL = lerp(WL, -0.9, prog(t, c[7], c[8])); WL = lerp(WL, BEDY - 0.05, prog(t, c[8] + 0.3, T.vacio));
  const tilt = 0.04 * prog(t, T.traba, T.traba + 0.3) + 0.12 * prog(t, T.inclina - 0.3, T.inclina + 0.3) + 0.1 * prog(t, c[4], c[5]);
  const sink = -0.15 - 4.2 * prog(t, c[5] + 0.3, c[6] + 0.1) ** 1.6;
  return { R, WL, tilt, sink, spin: lerp(0.8, 2.6, prog(t, T.agua2, T.crece + 0.5)) };
}

// =====================================================================================
// POSES
// =====================================================================================
const deckW = (lx, lz, out = V(0, 0, 0)) => rig.localToWorld(out.set(lx, DECK, lz));
const boatW = (lx, out = V(0, 0, 0)) => crewBoat.localToWorld(out.set(lx, 0.22, 0));
function onDeck(toon, lx, lz, p, t, kk) {
  const w = deckW(lx, lz, tmp3);
  toon.pose(alive({ blink: blinkAt(t, kk), ...p, x: w.x, y: w.y + (p.y || 0), z: w.z }, t, kk));
  toon.root.rotation.z = rig.rotation.z * 0.7;
}
const CAM = V(0, 1.6, 4);                         // hacia dónde "miran a cámara" en el lago
const RUN = { obr2: [T.siete - 0.65, T.siete - 0.15, 1.15, 0.3], boss: [T.siete + 0.15, T.abandonan + 0.05, 0.6, 0.75], prota: [T.abandonan - 0.05, T.abandonan + 0.5, -0.05, 0.45] };
const BOAT_GO = T.abandonan + 1.0;
/** Corre por la cubierta hasta el borde y salta a la lancha (slot = lugar en la lancha). */
function runner(tn, lx0, lz0, [t0, tj, slot, lz], t, kk, before) {
  if (t < t0) return before();
  const w2 = boatW(slot, V());
  if (t < tj) { const lx = lerp(lx0, 1.5, prog(t, t0, tj)); onDeck(tn, lx, lerp(lz0, lz, prog(t, t0, t0 + 0.25)), { face: PI / 2 - 0.4, walk: win(t, t0, tj + 0.1, 0.1), phase: (lx - lx0) / 0.9, stride: 0.6, look: CAM, mood: 'worried' }, t, kk); tn.root.visible = true; return; }
  const u = prog(t, tj, tj + 0.35), w1 = deckW(1.5, lz, V());
  const x = lerp(w1.x, w2.x, u), z = lerp(w1.z, w2.z, u), y = lerp(w1.y, w2.y, u) + hop(t, tj, 0.45, 0.35);
  tn.pose(alive({ x, y, z, face: u < 1 ? PI / 2 - 0.4 : 0.4, crouch: u < 1 ? 0.1 : 0.35, look: CAM, mood: 'worried', blink: blinkAt(t, kk), squash: settle(t, tj + 0.35, 0.15),
    handR: u >= 1 && tn === prota ? V(x + 0.2, y + 1.6, z + 0.1) : null, wR: u >= 1 && tn === prota ? 0.8 : 0 }, t, kk));
  tn.root.rotation.z = 0; tn.root.visible = true;
}
function poseLake(t, L) {
  const stagger = t >= RESET ? win(t, T.inclina - 0.2, T.inclina + 0.9, 0.2) : 0;
  if (t >= c[6]) return;
  if (t < RESET) {                                   // gancho
    const pw = deckW(0.15, 0.45, V());
    onDeck(prota, 0.15, 0.45, { face: 0.15, crouch: 0.25, look: CAM, handL: deckW(-0.35, 0.5, V()).add(V(0, 1.0, 0)), wL: 0.9, handR: talk(t, pw.x, pw.z, 1), wR: 0.7, ...moodAt(t, [[0, 'worried'], [c[1], 'surprised']]), y: hop(t, T.horas - 0.2, 0.08) }, t, 0);
    onDeck(obr2, -1.45, 0.65, { face: 0.35, crouch: 0.3, look: CAM, handR: deckW(-1.2, 0.95, V()).add(V(0, 0.5, 0)), wR: 0.9, mood: 'worried' }, t, 2);
    onDeck(boss, 0.95, 0.55, { face: -0.35, look: CAM, lean: -0.1, mood: 'surprised', handL: talk(t, deckW(0.95, 0.55, V()).x, deckW(0.95, 0.55, V()).z, -1), wL: 0.8 }, t, 5);
    for (const tn of [prota, obr2, boss]) tn.root.visible = true;
    if (t >= T.agujerito - 0.25 && t < T.lago0 + 0.25) obr2.root.visible = false;
  } else {
    // obrero protagonista: en la palanca, después corre
    runner(prota, 0.12, 0.45, RUN.prota, t, 0, () => {
      const lvr = deckW(DER.x + 0.62, DER.z + 0.6, V()); lvr.y += 1.0;
      onDeck(prota, 0.12, 0.45, { face: 0.5, lean: -0.25 * stagger + 0.12 * win(t, T.taladro, T.traba + 0.6, 0.2), crouch: 0.3 * stagger,
        handL: lvr, wL: t < T.capataz ? 0.95 : 0, handR: lvr, wR: t < T.inclina ? 0.9 : 0,
        look: t < T.lagos ? CAM : t < T.crece ? V(1.6, 1.3, 2.0) : CAM,
        y: hop(t, T.traba - 0.05, 0.08),
        ...moodAt(t, [[0, 'neutral'], [T.taladro, 'worried'], [T.traba + 0.2, 'surprised'], [T.inclina + 0.2, 'worried'], [T.lagos, 'surprised'], [T.crece, 'worried']]) }, t, 0);
      prota.root.visible = true; });
    runner(obr2, -0.8, 0.5, RUN.obr2, t, 2, () => {
      onDeck(obr2, -0.8, 0.5, { face: 0.35, lean: -0.2 * stagger, look: CAM, mood: t > T.inclina ? 'worried' : 'neutral' }, t, 2); obr2.root.visible = true; });
    runner(boss, 0.95, 0.55, RUN.boss, t, 5, () => {
      const laugh = win(t, T.capataz - 0.1, T.vacian + 0.5, 0.15), w = deckW(0.95, 0.55, V());
      onDeck(boss, 0.95, 0.55, { face: -0.35, lean: -0.2 * stagger - 0.12 * laugh * Math.abs(Math.sin(t * 9)), look: CAM, y: hop(t, T.vacian - 0.1, 0.12),
        handR: laugh > 0 ? V(w.x + 0.35 + 0.1 * Math.sin(t * 10), w.y + 1.25, w.z + 0.3) : null, wR: laugh,
        handL: laugh > 0 ? V(w.x - 0.2, w.y + 0.72, w.z + 0.25) : talk(t, w.x, w.z, -1), wL: laugh > 0 ? laugh * 0.8 : 0.6 * win(t, RESET, T.capataz, 0.2),
        ...moodAt(t, [[0, 'neutral'], [T.capataz - 0.1, 'happy'], [T.crece, 'surprised'], [T.siete, 'worried']]) }, t, 5);
      boss.root.visible = true; });
    // el tercero ya está en la lancha cuando corren los demás
    if (t >= c[4]) { const w = boatW(-0.75, V()); obr3.pose(alive({ x: w.x, y: w.y, z: w.z, face: -0.2, crouch: 0.35, look: CAM, mood: 'worried', blink: blinkAt(t, 3), handL: V(w.x - 0.2, w.y + 1.5, w.z + 0.2), wL: 0.9 * win(t, T.siete, BOAT_GO, 0.2) }, t, 3)); obr3.root.visible = true; }
  }
  prota.head.getWorldPosition(head.p); boss.head.getWorldPosition(head.b);
}
/** En la orilla de adelante. Pozo vacío: mirando a la cámara (que está en la orilla). Agua salada: mirando al lago. */
const BS = V(0.75, 0.25, 3.1), PS = V(-0.1, 0.25, 3.05), SHORE_CAM = V(0.33, 1.6, 7.6);
function poseShore(t) {
  const pit = t >= c[9] && t < c[10], refill = t >= c[13] && t < T.pero - 0.15, taste = t >= T.pero - 0.15 && t < c[14], bewild = t >= c[14] && t < c[15];
  if (!(pit || refill || taste || bewild)) return false;
  if (pit) {
    boss.root.visible = true;
    const turn = t >= T.vacio + 0.4;
    boss.pose(alive({ x: BS.x, z: BS.z, y: 0.25, face: turn ? -0.25 : -0.45, look: turn ? SHORE_CAM : V(BS.x + 1.5, 2.2, 9), blink: blinkAt(t, 1),
      handL: V(BS.x - 0.2, 2.0, BS.z + 0.1), wL: 0.9, handR: V(BS.x + 0.2, 2.0, BS.z + 0.1), wR: turn ? 0.9 : 0.5 + 0.4 * Math.abs(Math.sin(t * 5)),
      y: 0.25 + hop(t, c[9] + 0.3, 0.12), ...moodAt(t, [[0, 'surprised'], [T.raro, 'worried']]) }, t, 5));
    if (turn) {
      prota.root.visible = true;
      prota.pose(alive({ x: PS.x, z: PS.z, y: 0.25, face: 0.25, look: SHORE_CAM, blink: blinkAt(t, 0), handL: V(PS.x - 0.35, 1.5, PS.z - 0.3), wL: back(lin(t, T.raro - 0.4, T.raro)), mood: 'surprised' }, t, 0));
    }
  } else if (refill) {
    boss.root.visible = true;
    const x = 0.42, z = 3.4;
    boss.pose(alive({ x, z, y: 0.25, face: -0.5, look: V(0.2, 2.4, 7.6), blink: blinkAt(t, 1), handL: V(x - 0.55, 1.75, z - 0.3), wL: back(lin(t, c[13] + 0.2, c[13] + 0.5)), y: 0.25 + hop(t, T.llenar, 0.12), mood: 'surprised' }, t, 5));
  } else if (taste) {
    const px0 = -0.36, z0 = 2.95;
    prota.root.visible = true;
    const dip = win(t, T.llenar - 0.3, T.salada - 0.15, 0.25), yuck = prog(t, T.salada - 0.05, T.salada + 0.2);
    prota.pose(alive({ x: px0 + 0.3, z: z0 - 0.25, y: 0.25, face: PI, crouch: 0.55 * dip, lean: 0.25 * dip, look: V(px0, 1.2, -1), handR: yuck > 0 ? V(px0 + 0.4, 1.75, z0 - 0.45) : V(px0 + 0.35, 0.35 + 0.9 * (1 - dip), z0 - 0.55), wR: Math.max(dip, yuck),
      blink: blinkAt(t, 0), y: 0.25 + hop(t, T.salada, 0.14), tilt: -0.15 * yuck, ...moodAt(t, [[0, 'neutral'], [T.salada - 0.05, 'angry']]) }, t, 0));
  } else {
    const px0 = -0.36, bx0 = 0.4, z0 = 2.95, look = V(1.0, 0.4, -2.5);
    prota.root.visible = boss.root.visible = true;
    prota.pose(alive({ x: px0, z: z0, y: 0.25, face: PI - 0.35, look, blink: blinkAt(t, 0), handL: V(px0 - 0.22, 1.85, z0 - 0.15), wL: 0.9, mood: 'surprised' }, t, 0));
    boss.pose(alive({ x: bx0, z: z0 + 0.1, y: 0.25, face: PI + 0.35, look, blink: blinkAt(t, 1), handR: V(bx0 + 0.25, 1.85, z0 - 0.05), wR: 0.9, mood: 'worried' }, t, 5));
  }
  prota.head.getWorldPosition(head.p); boss.head.getWorldPosition(head.b);
  return true;
}
/** Canal: al lado del cartel; después en el borde de la barranca, con prismáticos. */
const binoUp = t => Math.max(win(t, c[11] + 0.4, T.cascada - 0.15, 0.2), win(t, T.cascada + 0.95, c[12] - 0.35, 0.15), win(t, c[12] + 1.0, T.cien - 0.3, 0.15), win(t, T.cien + 0.35, c[13] + 0.2, 0.15));
function poseCanal(t) {
  if (!(t >= c[10] && t < c[13])) return false;
  prota.root.visible = true;
  if (t < c[11]) {
    const x = KX - 1.05, z = -0.9;
    prota.pose(alive({ x, z, face: 0.35, look: t < T.correr ? V(KX - 1.9, 2.0, -1.9) : V(KX - 1.0, 1.5, 3), blink: blinkAt(t, 0), handR: V(x - 0.45, 1.7, z - 0.3), wR: back(lin(t, T.mar - 0.2, T.mar + 0.1)),
      y: hop(t, T.reves, 0.12), ...moodAt(t, [[0, 'neutral'], [T.correr, 'surprised']]) }, t, 0));
  } else {
    const x = KX - 1.05, z = -0.45, up = binoUp(t);
    tmp3.set(x + Math.sin(0.25) * 0.4, 1.52, z + Math.cos(0.25) * 0.4);
    prota.pose(alive({ x, z, face: 0.25, look: up > 0.5 ? V(KX - 0.2, -3.5, 5) : V(KX - 0.3, 1.5, 4), blink: up > 0.5 ? 0 : blinkAt(t, 0),
      handL: up > 0.05 ? V(tmp3.x - 0.07, tmp3.y - 0.05, tmp3.z) : null, wL: up, handR: up > 0.05 ? V(tmp3.x + 0.07, tmp3.y - 0.05, tmp3.z) : V(x + 0.35, 1.0, z + 0.3), wR: up > 0.05 ? up : 0.6,
      y: hop(t, T.cascada + 0.9, 0.16) + hop(t, at('salen', c[12]) + 0.95, 0.22) + hop(t, T.cien + 0.2, 0.14),
      ...moodAt(t, [[0, 'neutral'], [T.cascada + 0.85, 'surprised'], [c[12] + 0.8, 'surprised']]) }, t, 0));
    bino.visible = up > 0.3;
  }
  prota.head.getWorldPosition(head.p);
  return true;
}
/** El pescador: rema, salta a la orilla, mira el remolino; después, en el bote, ve salir las barcazas. */
const FS = V(0.55, 0.25, 3.35);
function poseFisher(t) {
  fisher.root.visible = false;
  const fin = t >= c[18], pop = t >= c[14] && t < c[15];
  if (!((t >= c[6] - 0.1 && t < c[8]) || pop || fin)) return;
  fisher.root.visible = true;
  if (fin || pop) { const w = rowboat.localToWorld(tmp3.set(-0.45, 0.12, 0));
    fisher.pose(alive({ x: w.x, y: w.y, z: w.z, face: fin ? 0.5 : 0.3, crouch: 0.5, look: fin ? CAM : V(1.5, 2.0, 6), blink: blinkAt(t, 3),
      handR: fin ? V(w.x + 0.3, w.y + 0.95, w.z + 0.25) : V(w.x + 0.55, w.y + 1.55, w.z - 0.35), wR: fin ? 0.9 : back(lin(t, c[14] + 0.5, c[14] + 0.8)), mood: fin ? 'happy' : 'surprised' }, t, 7));
    fisher.head.getWorldPosition(head.f); return; }
  if (t >= T.orilla6 + 0.3) {                     // en la orilla, señalando el remolino
    const point = back(lin(t, T.orilla6 + 0.4, T.orilla6 + 0.7));
    fisher.pose(alive({ x: FS.x, y: 0.25, z: FS.z, face: -0.45, look: t < c[7] + 0.6 ? V(0, 1.0, -4) : V(0.3, 2.0, 8), blink: blinkAt(t, 3),
      handL: V(FS.x - 0.6, 1.75 + 0.05 * Math.sin(t * 7), FS.z - 0.3), wL: point, handR: V(FS.x + 0.2, 1.95, FS.z + 0.1), wR: win(t, T.traga - 0.2, T.detras + 0.6, 0.2),
      y: 0.25 + hop(t, T.traga, 0.12) + hop(t, T.detras, 0.1), squash: settle(t, T.orilla6 + 0.3, 0.15) * breathe(t, 3), ...moodAt(t, [[0, 'surprised'], [T.decena, 'worried']]) }, t, 7));
    fisher.head.getWorldPosition(head.f); return;
  }
  const jump = prog(t, T.orilla6 - 0.15, T.orilla6 + 0.3);
  const w = rowboat.localToWorld(tmp3.set(0.0, 0.12, 0));
  const x = lerp(w.x, FS.x, jump), z = lerp(w.z, FS.z, jump), y = lerp(w.y, 0.25, jump) + hop(t, T.orilla6 - 0.15, 0.4, 0.45);
  const row = t < T.orilla6 - 0.15 ? 1 : 0;
  fisher.pose(alive({ x, y, z, face: jump > 0.5 ? 0.2 : 0.65, crouch: 0.5 * row, look: CAM, blink: blinkAt(t, 3),
    handL: row ? V(x - 0.1 + 0.15 * Math.sin(t * 9), y + 0.75, z + 0.3) : V(x - 0.25, y + 1.7, z), wL: row ? 0.8 : 0.9 * jump, handR: row ? V(x - 0.1 + 0.15 * Math.sin(t * 9), y + 0.75, z - 0.3) : null, wR: row ? 0.8 : 0,
    squash: settle(t, T.orilla6 + 0.3, 0.15), ...moodAt(t, [[0, 'worried'], [T.orilla6 + 0.3, 'surprised']]) }, t, 7));
  fisher.head.getWorldPosition(head.f);
}
/** El jardinero: riega, ve la grieta, corre fuera del pedazo que se cae y se agarra la cabeza. */
const GX0 = 0.9, GX1 = -2.5, GZ = -10.95;
function poseGardener(t) {
  gardener.root.visible = t >= c[8] && t < c[9];
  if (!gardener.root.visible) return;
  const r0 = T.derrumba - 0.45, r1 = T.derrumba + 0.55;
  let p;
  if (t < r0) p = { x: GX0, z: GZ, face: 0.35, look: t < T.orilla8 + 0.2 ? V(GX0 + 0.3, 0.4, GZ + 0.6) : V(0, 1.6, 4), handR: V(GX0 + 0.35, 0.9, GZ + 0.35), wR: 0.8, ...moodAt(t, [[0, 'happy'], [T.orilla8 + 0.2, 'surprised']]), y: 0.25 + hop(t, T.orilla8 + 0.2, 0.14) };
  else if (t < r1) p = { ...go(t, r0, r1, GX0, GX1, 0.72), z: GZ, y: 0.25, mood: 'worried' };
  else p = { x: GX1, z: GZ, y: 0.25, face: 0.55, look: V(-1.2, 2.0, -3), handL: V(GX1 - 0.2, 2.0, GZ + 0.1), wL: 0.9, handR: V(GX1 + 0.2, 2.0, GZ + 0.1), wR: 0.9, squash: settle(t, r1, 0.14), mood: 'worried' };
  gardener.pose(alive({ blink: blinkAt(t, 4), ...p }, t, 11));
  gardener.head.getWorldPosition(head.g);
}
/** Mineros: en el corte trabajan en la galería, ven entrar el agua y salen corriendo; después suben en la jaula. */
const MXS = [MX - 1.45, MX + 0.15, MX + 1.4], GALY = -9.6, GALZ = -1.7;
function poseMine(t) {
  const cutOn = t >= c[15] - 0.1 && t < c[16] + 1.5 || (t >= T.agujero16 - 0.3 && t < c[17]), on = t >= c[17] && t < c[18];
  miners.forEach((m, i) => {
    m.root.visible = on || cutOn; if (!m.root.visible) return;
    let p;
    if (!on) {
      const run0 = T.perforo + 0.55 + (2 - i) * 0.4, x0 = MXS[i];
      if (t < run0) p = { x: x0, y: GALY, z: GALZ, face: [0.4, 0.1, -0.3][i], look: t < T.perforo + 0.1 ? V(x0 + 0.4, GALY + 0.6, GALZ + 0.6) : V(MX - 0.6, GALY + 2.2, GALZ + 0.3),
        handR: V(x0 + 0.3, GALY + 0.9 + 0.12 * Math.abs(Math.sin(t * 6 + i)), GALZ + 0.35), wR: t < T.perforo ? 0.8 : 0, ...moodAt(t, [[0, 'neutral'], [T.perforo + 0.1, 'surprised']]), y: GALY + hop(t, T.perforo + 0.12 + i * 0.07, 0.2) };
      else { p = { ...go(t, run0, run0 + 3.8, x0, x0 + 4.6, 0.72), mood: 'worried' }; p.y = GALY; p.z = GALZ; }
    } else {
      const up = c[17] + 0.45, out = up + 0.15 + i * 0.25, x1 = [NX - 1.05, NX - 0.3, NX + 0.45][i];
      if (t < out) { const cy = cageY(t); p = { x: HF.x - 0.3 + i * 0.3, y: cy + 0.08, z: HF.z + 0.15 - (i % 2) * 0.2, face: 0, look: CAM, mood: 'worried' }; }
      else if (t < out + 0.8) p = { ...go(t, out, out + 0.8, HF.x - 0.3 + i * 0.3, x1, 0.65), z: lerp(HF.z + 0.1, 0.4, prog(t, out, out + 0.8)), mood: 'happy' };
      else { const cheer = back(lin(t, T.ninguna - 0.3 + i * 0.1, T.ninguna)); p = { x: x1, z: 0.4, face: [0.35, 0, -0.35][i], look: V(NX, 1.6, 6), y: hop(t, T.ninguna + i * 0.12, 0.2, 0.42) + hop(t, T.ninguna + 0.8 + i * 0.1, 0.12, 0.35),
        handL: V(x1 - 0.3, 2.05, 0.5), wL: cheer, handR: V(x1 + 0.3, 2.05, 0.5), wR: cheer, squash: settle(t, out + 0.8, 0.12) * breathe(t, i), mood: 'happy' }; }
    }
    m.pose(alive({ blink: blinkAt(t, i * 0.7), ...p }, t, 9 + i));
  });
  miners[1].head.getWorldPosition(head.m);
}
function poseKitchen(t) {
  if (!(t >= c[16] && t < c[17])) return false;
  boss.root.visible = true;
  const x = AX - 0.05, z = -0.85, drop = T.terron;
  const hand = t < drop ? V(CUP.x, CUP.y + 0.42, CUP.z) : V(x + 0.4, 1.2, z + 0.4);
  boss.pose(alive({ x, z, face: 0, look: t < drop + 0.4 ? CUP : V(AX, 1.4, 3), blink: blinkAt(t, 1), handR: hand, wR: 0.9, handL: talk(t, x, z, -1), wL: t > drop + 0.4 ? 0.8 : 0,
    y: hop(t, drop + 0.9, 0.1), ...moodAt(t, [[0, 'neutral'], [drop + 0.3, 'surprised'], [T.agrando - 0.3, 'happy']]) }, t, 5));
  boss.head.getWorldPosition(head.b);
  return true;
}
const cageY = t => lerp(-2.3, 0, prog(t, c[17] - 0.05, c[17] + 0.45));
function poseFinal(t) {
  if (t < c[18]) return false;
  prota.root.visible = true;
  const w = rowboat.localToWorld(tmp3.set(0.35, 0.12, 0)), lift = back(lin(t, c[18] + 0.1, c[18] + 0.5));
  const hp = V(w.x + 0.42, w.y + 1.15 + 0.25 * lift, w.z + 0.3);
  prota.pose(alive({ x: w.x, y: w.y, z: w.z, face: -0.25, crouch: 0.15, look: T.agujerito18 < t ? CAM : hp, blink: blinkAt(t, 0), handL: V(hp.x - 0.19, hp.y - 0.02, hp.z), handR: V(hp.x + 0.19, hp.y - 0.02, hp.z), wL: 1, wR: 1,
    ...moodAt(t, [[0, 'surprised'], [T.agujerito18, 'happy']]) }, t, 0));
  bit.visible = true; bit.position.copy(hp); bit.rotation.set(0.25, 0.2 * Math.sin(t * 1.5), 0);
  prota.head.getWorldPosition(head.p);
  return true;
}

// =====================================================================================
// CUADRO
// =====================================================================================
const RB0 = V(-1.7, 0, -1.4);
function update(t) {
  const L = lakeState(t);
  // agua del lago
  const drained = L.WL <= BEDY + 0.02;
  water.visible = !drained; water.position.set(HOLE.x, L.WL, HOLE.z); setRing(L.R > 0.05 ? L.R : 0.02);
  waterTex.offset.set(0.02 * t, 0.015 * t);
  waterMat.color.set(L.refill && t >= c[13] + 0.5 ? 0xd2f0dc : 0xffffff);
  const D = Math.max(L.R * 1.55, 0.01);
  funnel.visible = funnelCore.visible = !drained && L.R > 0.05;
  funnel.scale.set(Math.max(L.R, 0.01), D, Math.max(L.R, 0.01)); funnel.position.set(HOLE.x, L.WL - D / 2, HOLE.z); funTex.offset.x = -t * 0.35 * L.spin;
  funnelCore.scale.setScalar(Math.max(L.R * 0.12, 0.01)); funnelCore.position.set(HOLE.x, L.WL - D + 0.02, HOLE.z);
  swirlG.visible = !drained && L.R > 0.05; swirlG.position.set(HOLE.x, L.WL + 0.02, HOLE.z); swirl.scale.set(L.R * 1.45, L.R * 1.45, 1); swirlG.rotation.y = t * 0.9 * L.spin;
  crater.visible = craterDark.visible = drained;
  // plataforma
  rig.visible = t < c[6] + 0.1 && L.sink > -5;
  setRig(t, L);
  const turning = t >= T.taladro - 0.3 && t < T.traba; pipe.rotation.y = turning ? t * 14 : (t < RESET ? 0 : T.traba * 14); table.rotation.y = pipe.rotation.y;
  chapa.visible = t < RESET;
  lever.userData.arm.forEach(m => { m.parent.rotation.x = -0.35 * win(t, T.taladro, T.traba + 0.5, 0.15); });
  // lancha
  { const go0 = BOAT_GO, u = prog(t, go0, go0 + 1.5);
    crewBoat.visible = t < c[6]; crewBoat.position.set(lerp(3.05, 7.4, u), L.WL + 0.02 * Math.sin(t * 4), lerp(-6.3, 0.2, u)); crewBoat.rotation.set(0, lerp(0, -0.55, prog(t, go0, go0 + 0.4)), 0.03 * Math.sin(t * 3)); crewBoat.updateMatrixWorld(true);
    wake.forEach((m, i) => { const on = u > 0.02 && u < 0.99; m.visible = on; if (!on) return; const q = ((t * 2 + i / 6) % 1); m.position.set(crewBoat.position.x - 1.3 - q * 1.6, L.WL + 0.03, crewBoat.position.z - 0.5 * q + 0.15 * Math.sin(i)); m.scale.setScalar(0.5 + 1.4 * q); m.material.opacity = 0.8 * (1 - q); }); }
  // barcazas
  barges.forEach((b, i) => {
    const ts = SWALLOW[i];
    let x, z, y = L.WL, ry = 0, rz = 0, vis = true;
    if (t < RESET) { const a = t * 0.9 + i * 1.05, r = 3.3 + 0.25 * i; x = HOLE.x + r * Math.cos(a); z = HOLE.z + r * Math.sin(a) * 0.9; ry = -a; vis = i < 3; }
    else if (L.refill) { vis = i < 4 && t >= c[14] + 0.3 + i * 0.45; const u = t - (c[14] + 0.3 + i * 0.45);
      x = POP[i % 4][0]; z = POP[i % 4][1]; y = -0.9 + 0.95 * back(lin(u, 0, 0.45)) + 0.04 * Math.sin(t * 2.5 + i); ry = 0.4 * i; rz = 0.05 * Math.sin(t * 2 + i); }
    else if (t < ts) { const drift = prog(t, T.crece, ts); const a0 = Math.atan2(PARK[i][1] - HOLE.z, PARK[i][0] - HOLE.x), r0 = Math.hypot(PARK[i][0] - HOLE.x, PARK[i][1] - HOLE.z);
      const a = a0 + drift * 1.2, r = lerp(r0, L.R + 1.0, drift); x = HOLE.x + r * Math.cos(a); z = HOLE.z + r * Math.sin(a); ry = -a - PI / 2 * drift; }
    else { const u = lin(t, ts, ts + 0.9); vis = u < 1; const a0 = Math.atan2(PARK[i][1] - HOLE.z, PARK[i][0] - HOLE.x) + 1.2 + u * 2.2, r = lerp(L.R + 1.0, 0.2, u);
      x = HOLE.x + r * Math.cos(a0); z = HOLE.z + r * Math.sin(a0); y = L.WL - 2.2 * u * u; ry = -a0 - PI / 2; rz = 0.9 * u; }
    b.visible = vis && !(L.WL <= BEDY + 0.02 && !L.refill); b.position.set(x, y, z); b.rotation.set(0, ry, rz);
  });
  // pedazo de jardín
  { const crack = t >= c[8] ? 1 : 0, f = prog(t, T.derrumba - 0.1, T.derrumba + 0.8), drop = lin(t, T.cae - 0.2, T.arboles + 0.6);
    chunk.visible = t < c[9]; crackM.visible = t >= T.orilla8 && t < c[9]; crackM.scale.set(1, 1 + 4 * f, 1);
    chunk.position.set(CHUNK0.x, CHUNK0.y - 0.3 * f - 3.5 * drop * drop, CHUNK0.z + 0.8 * f + 2.8 * drop); chunk.rotation.set(0.5 * f + 0.6 * drop, 0, 0.05 * crack * Math.sin(t * 30) * win(t, T.orilla8, T.derrumba, 0.1));
    gardenSign.visible = t >= c[8] && t < T.derrumba - 0.05; gardenSign.position.y = 0.25 + 0.02 * crack * Math.sin(t * 25) * win(t, T.orilla8, T.cae, 0.2); }
  // bote del pescador
  { const fin = t >= c[18], u = prog(t, c[6] - 0.2, T.orilla6 - 0.15);
    const pop = t >= c[14] && t < c[15];
    rowboat.visible = (t >= c[6] - 0.2 && t < c[8]) || pop || fin;
    if (fin) rowboat.position.set(HOLE.x + 0.05, 0.02 * Math.sin(t * 2), HOLE.z + 1.6), rowboat.rotation.set(0, 0.2, 0.03 * Math.sin(t * 1.7));
    else if (pop) rowboat.position.set(0.1, 0.02 * Math.sin(t * 2.2), -1.7), rowboat.rotation.set(0, 0.3, 0.03 * Math.sin(t * 1.9));
    else rowboat.position.set(lerp(RB0.x, FS.x - 0.15, u), L.WL + 0.02 * Math.sin(t * 5), lerp(RB0.z, 2.05, u)), rowboat.rotation.set(0, -0.45, 0.04 * Math.sin(t * 4));
    rowboat.updateMatrixWorld(true);
    rowboat.userData.oars.forEach((o, i) => { o.rotation.y = (fin ? 0.2 : 0.6 * Math.sin(t * 9)) * (i ? 1 : -1); }); }
  bit.visible = false;
  // personajes
  for (const tn of [prota, obr2, obr3, boss]) tn.root.visible = false;
  if (!poseFinal(t) && !poseKitchen(t) && !poseCanal(t) && !poseShore(t) && t < c[9]) poseLake(t, L);
  bino.visible = false;
  poseFisher(t); poseMine(t); poseGardener(t);
  // canal: agua que corre al revés, cascada, espuma, chorros
  canalTex.offset.y = t >= c[10] ? t * 0.9 : -t * 0.5;
  fallTex.offset.y = t * 1.6; seaSign.visible = t < c[11]; ruler.visible = t < c[12]; gRuler.visible = t >= c[12] && t < c[13];
  foam.forEach((m, i) => { const u = (t * 0.8 + m.userData.k) % 1; m.position.set(KX - 0.7 + (i % 4) * 0.45, KB + 0.2 + 0.6 * u, 0.4 + 0.25 * (i % 2)); m.scale.setScalar(0.6 + 0.8 * u); });
  geysers.forEach(g => { const d = g.userData, on = t >= c[12] && t < c[13];
    const h = on ? d.h * back(lin(t, T.salen = T.salen || at('salen', c[12]), T.salen + 0.7 + d.d)) * (0.92 + 0.08 * Math.sin(t * 9 + d.d * 10)) : 0;
    g.visible = h > 0.05; d.col.scale.set(1, Math.max(h, 0.01), 1); d.col.position.y = h / 2; d.top.position.y = h; d.top.scale.setScalar(0.8 + 0.3 * Math.sin(t * 11 + d.d * 7) ** 2); });
  // corte de la tierra
  if (t >= c[15] - 0.1 && t < c[17] + 0.05) {
    const pierce = prog(t, T.perforo - 0.2, T.perforo + 0.2);
    const drill = t < c[16] - 0.5 ? lerp(-5.0, -7.45, prog(t, c[15], T.perforo)) : -7.45;
    const hole = t < T.perforo ? 0 : lerp(0.05, 0.2, prog(t, T.perforo, c[16] + 0.5)) + (t >= T.agujero16 - 0.9 ? 1.1 * prog(t, T.agujero16 - 0.6, T.agrando + 0.4) : 0);
    const fill = t < T.perforo ? 0 : lerp(0.05, 0.4, prog(t, T.perforo, c[16] + 0.6)) + (t >= T.agujero16 - 0.9 ? 0.55 * prog(t, T.agujero16 - 0.6, T.agrando + 0.5) : 0);
    paintCut({ drill, hole: hole * pierce, fill, fill2: t >= T.agujero16 - 0.9 ? prog(t, T.agujero16 - 0.3, T.agrando + 0.6) : 0, lake: -0.0 - 0.25 * (hole > 0.5 ? prog(t, T.agujero16 - 0.6, T.agrando + 0.4) : 0), time: t });
  }
  // cocina: terrón que cae y se deshace
  { const on = t >= c[16] && t < c[17]; cube.visible = on; teaSwirl.visible = on && t > T.terron;
    if (on) { boss.hand(1, tmp); const fallU = lin(t, T.terron, T.terron + 0.25), melt = prog(t, T.terron + 0.25, T.agrando + 0.2);
      if (t < T.terron) cube.position.set(tmp.x, tmp.y - 0.06, tmp.z); else cube.position.set(CUP.x, lerp(CUP.y + 0.42, CUP.y + 0.2, fallU * fallU) - 0.06 * melt, CUP.z);
      cube.scale.setScalar(Math.max(1 - melt, 0.001)); cube.rotation.set(t * 0.5, t * 0.8, 0); teaSwirl.rotation.z = -t * 6; }
    CUP.steam.forEach((m, i) => { const u = (t * 0.6 + i / 3) % 1; m.position.set(CUP.x + 0.03 * Math.sin(t * 3 + i), CUP.y + 0.25 + 0.35 * u, CUP.z); m.material.opacity = 0.6 * (1 - u); }); }
  // mina: jaula y rueda
  cage.position.set(HF.x, cageY(t), HF.z + 0.15); gate.position.x = -1.1 * prog(t, c[17] + 0.45, c[17] + 0.7); HF.wheel.rotation.z = -t * 3 * (t < c[17] + 0.5 ? 1 : 0.2);
  // signos y partículas
  const q1 = t < RESET ? popIn(t, T.nadie - 0.1, c[2]) : (t >= T.vacio + 0.4 && t < c[10]) ? popIn(t, T.raro - 0.3, c[10]) : (t >= c[14] && t < c[15]) ? popIn(t, T.solas - 0.6, c[15]) : (t >= c[10] && t < c[11]) ? popIn(t, T.correr, c[11]) : 0;
  k.glyphAt(qA, head.p, t >= c[10] && t < c[11] ? 0.45 : t >= c[9] && t < c[10] ? -0.45 : -0.45, 0.32, q1, 0.12 * Math.sin(t * 5));
  k.glyphAt(qB, head.b, 0.45, 0.32, (t >= c[14] && t < c[15]) ? popIn(t, T.solas - 0.4, c[15]) : 0, 0.12 * Math.sin(t * 5 + 1));
  k.glyphAt(bang, head.p, -0.45, 0.3, t >= c[3] && t < c[4] + 0.6 ? popIn(t, T.lagos, T.crece + 0.3) : t >= RESET && t < c[3] ? popIn(t, T.traba + 0.1, T.inclina + 0.6) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(bang2, head.f, 0.45, 0.3, t >= c[6] && t < c[8] ? popIn(t, T.orilla6 + 0.3, T.decena) : t >= c[14] && t < c[15] ? popIn(t, c[14] + 0.6, T.flote) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(bang3, head.g, 0.45, 0.3, t >= c[8] && t < c[9] ? popIn(t, T.orilla8 + 0.2, T.derrumba + 0.6) : 0, 0.1 * Math.sin(t * 8));
  bangM.forEach((m, i) => { miners[i].head.getWorldPosition(tmp2); k.glyphAt(m, tmp2, 0.42, 0.28, t >= c[15] && t < c[16] + 1 ? popIn(t, T.perforo + 0.15 + i * 0.07, T.perforo + 1.4) : 0, 0.1 * Math.sin(t * 8 + i)); });
  // chispas: el taladro que se traba, el taladro que perfora (en el corte)
  sparks.forEach((m, i) => { const on1 = t >= T.traba - 0.1 && t < T.traba + 0.7, on2 = t >= T.perforo - 0.1 && t < T.perforo + 0.8;
    if (on1) deckW(DER.x + 0.25, DER.z + 0.35, tmp2).setY(tmp2.y + 0.15); else if (on2) tmp2.set(PIPEX, -7.45, -1.7);
    const u = on1 ? (t - T.traba + 0.1) / 0.8 : (t - T.perforo + 0.1) / 0.9;
    k.glyphAt(m, tmp2, [-0.3, 0.32, -0.18, 0.25, 0.02][i] * (0.6 + u), [0.15, 0.2, 0.42, 0.38, 0.55][i] * (0.5 + u), (on1 || on2) ? back(u * 3) * (1 - prog(u, 0.7, 1)) : 0, t * 2 + i); });
  // salpicones: la plataforma se hunde, las barcazas, el jardín
  drops.forEach((m, i) => { let t0 = -9, at0 = HOLE;
    if (t >= T.hunde - 0.1 && t < T.hunde + 1.1) t0 = T.hunde - 0.1; else if (t >= SWALLOW[2] + 0.5 && t < SWALLOW[2] + 1.5) t0 = SWALLOW[2] + 0.5; else if (t >= T.cae && t < T.cae + 1.0) t0 = T.cae;
        const u = (t - t0) / 0.9; m.visible = u > 0 && u < 1; if (!m.visible) return;
    const a = i * 2 * PI / drops.length, sp = 1.3 + 0.5 * (i % 3);
    m.position.set(at0.x + Math.cos(a) * sp * u * 1.4, (t0 === T.varias - 0.2 ? 0 : lakeState(t).WL) + 2.2 * u - 2.6 * u * u + 0.1, at0.z + Math.sin(a) * sp * u * 0.9); });
  puffA(t, T.cae, 0.2, -8.2, 1, 0.3); puffB(t, T.derrumba, -0.8, -10.3, -1, 0.35);
  puffC(t, T.abandonan + 0.2, 1.8, -4.2, 1, 0.6); puffD(t, c[17] + 0.45, HF.x, HF.z + 0.4, -1, 0.1);
  sweat.forEach((m, i) => { const on = t >= T.crece && t < T.abandonan + 0.4, u = (t * 1.7 + i / 2) % 1, s = i ? 1 : -1; m.visible = on; if (!on) return; m.position.set(head.p.x + s * (0.3 + 0.25 * u), head.p.y + 0.22 + 0.3 * u - 0.6 * u * u, head.p.z + 0.25); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
}

// =====================================================================================
// CÁMARA
// =====================================================================================
function setRig(t, L) { rig.position.set(HOLE.x + 0.1, L.WL + L.sink + 0.02 * Math.sin(t * 3), HOLE.z + 0.25); rig.rotation.set(0.06 * L.tilt / 0.2, 0.15, L.tilt + (t >= c[5] ? 0.35 * prog(t, c[5] + 0.3, c[6]) : 0)); rig.updateMatrixWorld(true); }
/** Punto de la plataforma en el mundo en el instante t (para apuntar las tomas). */
const DW = (t, lx, ly, lz) => { setRig(t, lakeState(t)); return rig.localToWorld(V(lx, ly, lz)); };
const A = (v, dx, dy, dz) => [v.x + dx, v.y + dy, v.z + dz];
const CHP = DW(1.0, DER.x, DECK + 1.15, DER.z + 0.5), P5 = DW(5.3, 0.15, DECK, 0.45), M6 = DW(6.5, 0.55, DECK, 0.5), P8 = DW(8.6, 0.12, DECK, 0.45), B13 = DW(13.0, 0.95, DECK, 0.55), P14 = DW(14.2, 0.12, DECK, 0.45);
const H0 = [HOLE.x, HOLE.y, HOLE.z];
k.shots([
  { t: 0, pos: [0.15, 1.5, 2.3], look: [-0.05, 1.5, -4.8] },
  { t: T.agujerito - 0.2, pos: A(CHP, 0.35, -0.35, 2.4), look: A(CHP, 0.1, 0.3, 0) },
  { t: T.lago0 + 0.25, pos: [0.4, 4.2, 7.0], look: [0.0, 0.0, -5] },
  { t: T.horas - 0.1, pos: [0.4, 8.5, 10.0], look: [0.0, -1.0, -5], glide: true },
  { t: c[1] + 0.05, pos: A(P5, 0.25, 1.45, 2.6), look: A(P5, 0.1, 1.15, 0) },
  { t: T.agua1 - 0.6, pos: A(M6, 0, 1.5, 4.0), look: A(M6, 0, 1.05, 0) },
  { t: RESET, pos: [0.1, 2.3, 3.2], look: [0.0, 1.1, -5], cut: true },
  { t: T.taladro - 0.2, pos: A(P8, 0.05, 1.35, 3.0), look: A(P8, 0.0, 0.95, 0) },
  { t: T.plataf2 - 0.1, pos: [0.3, 2.2, 0.8], look: [0.15, 1.15, -5] },
  { t: T.agua2 - 0.15, pos: [0.4, 4.8, 3.4], look: [-0.1, 0.0, -4.8] },
  { t: c[3], pos: A(B13, 0.05, 1.45, 2.6), look: A(B13, 0, 1.2, 0) },
  { t: T.lagos - 0.05, pos: A(P14, -0.1, 1.5, 3.0), look: A(P14, -0.2, 1.2, 0) },
  { t: c[4], pos: [0.4, 6.0, 8.5], look: [0.2, 0.0, -4.8] },
  { t: T.siete - 0.15, pos: [0.55, 2.4, 1.0], look: [0.72, 0.8, -4.6] },
  { t: BOAT_GO - 0.1, pos: [3.2, 2.9, 4.6], look: [3.4, 0.2, -3.4] },
  { t: c[5], pos: [0.3, 5.0, 6.5], look: [0.1, 0.0, -4.8] },
  { t: T.hunde - 0.15, pos: [-0.4, 2.3, -0.9], look: [-0.5, 0.2, -5.0] },
  { t: c[6], pos: [FS.x - 0.3, 1.8, 6.8], look: [FS.x - 0.35, 0.6, 0.6] },
  { t: T.orilla6 - 0.1, pos: [FS.x, 1.6, 7.0], look: [FS.x, 1.0, 2.8] },
  { t: c[7], pos: [0.0, 2.3, 7.9], look: [0.15, 0.1, -4.0] },
  { t: T.decena - 0.15, pos: [0.45, 2.6, 7.6], look: [0.15, -0.3, -4.2] },
  { t: c[8], pos: [-0.15, 2.2, -3.8], look: [-0.15, 0.9, -11.4] },
  { t: T.derrumba - 0.05, pos: [-2.4, 2.3, -4.6], look: [-2.0, 0.3, -11.2] },
  { t: T.cae - 0.1, pos: [-2.2, 3.4, -2.6], look: [-1.0, -0.8, -9.6] },
  { t: T.cae + 0.85, pos: [-2.3, 1.6, -7.4], look: [-2.45, 1.2, -10.95] },
  { t: c[9], pos: [0.2, 3.6, 8.6], look: [-0.3, -1.8, -4.6] },
  { t: T.vacio + 0.4, pos: [0.33, 1.6, 7.6], look: [0.33, 1.2, 3.0] },
  { t: c[10], pos: [KX - 1.1, 2.6, 4.4], look: [KX - 1.3, 1.0, -1.6], cut: true },
  { t: T.empieza = at('empieza', c[10]), pos: [KX - 1.47, 1.9, 3.5], look: [KX - 1.47, 1.6, -1.6] },
  { t: c[11], pos: [KX - 1.25, 1.1, 3.2], look: [KX - 1.2, 0.95, -0.4] },
  { t: T.cascada - 0.1, pos: [KX + 1.2, -2.4, 6.4], look: [KX + 1.2, -2.6, 0] },
  { t: T.cascada + 0.85, pos: [KX - 0.8, 1.45, 2.9], look: [KX - 0.95, 1.2, -0.45] },
  { t: c[12], pos: [KX - 1.0, 1.0, 16.5], look: [KX - 1.3, 0.8, 2.5] },
  { t: c[12] + 0.95, pos: [KX - 0.75, 1.45, 3.0], look: [KX - 0.95, 1.2, -0.45] },
  { t: T.cien - 0.4, pos: [KX - 0.9, 3.6, 10.0], look: [KX - 1.0, 3.4, 3.4] },
  { t: T.cien + 0.4, pos: [KX - 0.85, 1.5, 3.1], look: [KX - 0.95, 1.25, -0.45] },
  { t: c[13], pos: [0.2, 3.0, 7.6], look: [-0.2, -1.4, -4.5], cut: true },
  { t: T.pero = at('pero', c[13]) - 0.1, pos: [0.1, 1.5, -0.7], look: [-0.05, 0.9, 2.7] },
  { t: c[14], pos: [0.2, 4.2, 2.2], look: [0.2, -0.2, -4.0] },
  { t: T.varias + 0.05, pos: [-0.3, 3.0, 1.9], look: [0.0, -0.1, -3.6] },
  { t: T.flote + 0.1, pos: [0.05, 1.6, -1.6], look: [0.05, 1.25, 3.0] },
  { t: c[15], pos: [MX - 0.2, 0.6, 7.5], look: [MX - 0.2, 0.2, -2], cut: true },
  { t: c[15] + 0.85, pos: [MX - 0.2, 0.3, 6.6], look: [MX - 0.2, -0.2, -2] },
  { t: T.debajo + 0.6, pos: [MX - 0.1, -8.3, 8.4], look: [MX - 0.1, -8.4, -2], glide: true },
  { t: T.mina - 0.05, pos: [MX - 0.1, -8.2, 7.4], look: [MX - 0.1, -8.3, -2] },
  { t: T.taladro15 - 0.1, pos: [MX - 0.55, -7.9, 5.4], look: [MX - 0.55, -8.1, -2] },
  { t: c[16], pos: [MX + 0.4, -7.2, 8.6], look: [MX + 0.4, -8.0, -2] },
  { t: T.terron - 0.3, pos: [AX, 1.75, 3.3], look: [AX, 1.2, -0.4], cut: true },
  { t: T.agujero16 - 0.2, pos: [MX + 0.6, -5.6, 9.6], look: [MX + 0.4, -6.6, -2], cut: true },
  { t: c[17], pos: [NX + 0.1, 1.7, 7.4], look: [NX + 0.1, 1.6, 0], cut: true },
  { t: T.ninguna - 0.15, pos: [NX - 0.05, 1.45, 4.4], look: [NX - 0.05, 1.3, 0] },
  { t: c[18], pos: [0.25, 2.0, 1.8], look: [0.15, 1.2, -5], cut: true },
  { t: T.agujerito18 - 0.1, pos: [0.62, 1.6, -0.4], look: [0.62, 1.25, -3.4] },
], { push: 0.09, sway: 0.02 });
k.follow(t => head.p);

// =====================================================================================
// CARTELES (3 grandes: el del cuadro 0, la mina y el anclaje)
// =====================================================================================
{ const t0 = tag({ text: 'UN LAGO ENTERO\nDESAPARECIÓ', big: true, off: [540, 290], from: -0.4, to: T.horas + 0.2 }); Object.assign(t0.el.style, { whiteSpace: 'pre', textAlign: 'center', fontSize: '72px', lineHeight: '1.12' }); }
tag({ text: '¡MINA DE SAL!', big: true, off: [540, 300], from: T.mina - 0.05, to: c[16] - 0.1 });
tag({ text: 'LUISIANA · 1980', big: true, off: [540, 290], from: c[17] + 0.1, to: T.ninguna - 0.2 });

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.4); sfx(0.1, 'splash', 0.35);
sfx(T.taladro - 0.3, 'drill', 0.5); sfx(T.traba, 'clang', 0.7); sfx(T.inclina - 0.1, 'thud', 0.6);
sfx(T.vacian + 0.2, 'pop', 0.5);
sfx(T.crece - 0.2, 'riser', 0.4); sfx(T.abandonan + 0.45, 'whoosh', 0.8);
sfx(T.hunde - 0.1, 'splash', 0.7); sfx(T.hunde + 0.1, 'thud', 0.5);
sfx(T.orilla6 + 0.25, 'thud', 0.5);
SWALLOW.forEach((s, i) => { if (i % 2 === 0) sfx(s + 0.5, 'splash', 0.45); });
sfx(T.derrumba, 'thud', 0.8); sfx(T.cae, 'splash', 0.6);
sfx(T.correr, 'hiss', 0.4); sfx(T.cascada - 0.1, 'splash', 0.6);
sfx(at('salen', c[12]) - 0.05, 'boom', 0.45); sfx(at('salen', c[12]), 'hiss', 0.5);
sfx(T.llenar, 'splash', 0.4); sfx(c[14] + 0.3, 'splash', 0.45); sfx(c[14] + 1.2, 'splash', 0.45);
sfx(T.hasta, 'riser_to', 1); sfx(T.hasta, 'boom', 0.55);
sfx(T.perforo, 'clang', 0.7); sfx(T.perforo + 0.1, 'splash', 0.4);
sfx(T.terron + 0.25, 'splash', 0.35);
sfx(c[17] + 0.45, 'clang', 0.5); sfx(T.ninguna, 'pop', 0.6);
sfx(T.agujerito18, 'tap', 0.6);

k.run(update);

function plane0(parent, color, w, h, x, y, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(color)); m.position.set(x, y, z); parent.add(m); return m; }
