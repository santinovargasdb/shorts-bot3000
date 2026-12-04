// Episodio: Violet Jessop, la camarera que sobrevivió al Olympic (1911), al Titanic (1912) y al Britannic (1916).
// Dos decorados lado a lado: PUERTO-MAR de día (x ~ -15..30: muelle a la izquierda, mar abierto, el cartel del choque a la
// derecha) y NOCHE (x = 200: el costado del barco, el bote 16, el mar). Tiempos de out/jessop/timing.json.
// Partículas con tamaños ABSOLUTOS (nada de setScalar sobre geometría de tamaño 1).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, hills } from '/lib/decor.js';

const k = await setup('jessop', { sky: [[0, '#5fb0ea'], [0.55, '#bfe6f7'], [1, '#fdf3d6']] });
const { scene, c, at, END, sfx, tag, BIG, glyph, glyphAt, sign, poly, stroke, plane } = k;
const NX = 200, DKX = -8.4, PLX = 9.7, OLX = 10.6;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const mat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, ...o });
function rngf(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function lineP(parent, pts, w, color, z = 0.02) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(dx, dy) + w, w), mat(color)); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); m.rotation.z = Math.atan2(dy, dx); parent.add(m);
  }
}

// ---------- tiempos (palabras) ----------
const T = {
  flota: at('flota', 0), hunde: at('hunde', 0), tercera: at('tercera', 0), pasa: at('pasa', 0),
  raro: at('raro', c[1]), sobreviva: at('sobreviva', c[1]), despues: at('despues', c[1]),
  choca: at('choca', c[2]), guerra: at('guerra', c[2]), nadie: at('nadie', c[2]),
  ano: at('ano', c[3]), empieza: at('empieza', c[3]), insum: at('insumergible', c[3]), cuatro: at('cuatro', c[3]), hunde4: at('hunde', c[3]),
  guia: at('guia', c[4]), cubierta: at('cubierta', c[4]), mandan: at('mandan', c[4]), bote: at('bote', c[4]),
  pasa6: at('pasa', c[5]), bajar: at('bajar', c[5]), oficial: at('oficial', c[5]), bebe: at('bebe', c[5]), brazos: at('brazos', c[5]), segun: at('segun', c[5]),
  rescate: at('rescate', c[6]), mujer: at('mujer', c[6]), saca: at('saca', c[6]), gracias: at('gracias', c[6]),
  anos8: at('anos', c[7]), vuelve: at('vuelve', c[7]), hospital: at('hospital', c[7]),
  mina: at('mina', c[8]), estalla: at('estalla', c[8]), empieza9: at('empieza', c[8]), hundirse: at('hundirse', c[8]),
  helices: at('helices', c[9]), salta: at('salta', c[9]), golpea: at('golpea', c[9]), quilla: at('quilla', c[9]),
  sobrevive: at('sobrevive', c[10]), sigue: at('sigue', c[10]), cincuenta: at('cincuenta', c[10]),
  murio: at('murio', c[11]), tres: at('tres', c[11]), tierra: at('tierra', c[11]), barcos: at('barcos', c[11]), ella: at('ella', c[11]),
};
const IMP = at('su', c[9]) + 0.4;                      // el silencio del impacto está adentro de la frase 10: la voz arranca ~0,5 s después

// =====================================================================================
// EL BARCO (de costado, proa a la derecha). Origen = línea de flotación en el centro.
// =====================================================================================
function makeLiner({ hull = 0x15171c, upper = 0xf4f1e8, stripe = null, cross = false, funnels = 4, night = false, scale = 0.6 } = {}) {
  const g = new THREE.Group(), root = new THREE.Group(); root.add(g); g.scale.setScalar(scale); scene.add(root);
  const layer = (pts, col, z, w = 0.06) => { const p = poly(g, pts, col, w); p.position.z = z; return p; };
  layer([[-4.0, -0.9], [-4.15, 0.5], [-4.1, 1.0], [3.5, 1.0], [4.7, 1.6], [3.9, -0.1], [3.0, -0.9]], hull, 0);
  layer([[-3.4, 1.0], [-3.4, 1.75], [3.0, 1.75], [3.0, 1.0]], upper, 0.02, 0.05);
  layer([[-2.8, 1.75], [-2.8, 2.45], [2.3, 2.45], [2.3, 1.75]], upper, 0.03, 0.05);
  const wc = night ? 0xffe08a : 0xcfeaf7;
  for (let i = 0; i < 17; i++) { const x = -3.7 + i * 0.46; if (x < 3.4) plane(g, wc, 0.14, 0.14, x, 0.45, 0.045); }
  for (let i = 0; i < 12; i++) plane(g, night ? 0xffe08a : 0x4a5a78, 0.2, 0.22, -3.1 + i * 0.52, 1.38, 0.05);
  for (let i = 0; i < 9; i++) plane(g, night ? 0xffe08a : 0x4a5a78, 0.2, 0.22, -2.5 + i * 0.55, 2.1, 0.06);
  if (stripe) plane(g, stripe, 7.4, 0.11, -0.1, 0.78, 0.047);
  if (cross) { plane(g, 0xffffff, 0.85, 0.7, 0.0, 1.4, 0.075); plane(g, 0xd8352a, 0.6, 0.18, 0.0, 1.4, 0.08); plane(g, 0xd8352a, 0.18, 0.55, 0.0, 1.4, 0.08); }
  const tops = [];
  for (let i = 0; i < funnels; i++) {
    const x = funnels === 1 ? 0 : -1.8 + i * (3.6 / (funnels - 1)), p = layer([[x - 0.3, 2.45], [x - 0.27, 3.9], [x + 0.27, 3.9], [x + 0.3, 2.45]], 0xe3a03a, 0.01 + 0.002 * i, 0.05);
    layer([[x - 0.27, 3.55], [x - 0.27, 3.9], [x + 0.27, 3.9], [x + 0.27, 3.55]], 0x15171c, 0.04, 0.03); tops.push(V(x, 3.95, 0));
  }
  lineP(g, [[-2.9, 1.75], [-2.9, 4.2]], 0.05, 0x1e1428, 0.04); lineP(g, [[2.6, 1.7], [2.6, 3.9]], 0.05, 0x1e1428, 0.04);
  lineP(g, [[4.0, 1.4], [4.7, 2.6]], 0.05, 0x1e1428, 0.04);
  const smoke = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat(0x6a6f7a, { transparent: true })); m.visible = false; g.add(m); return m; });
  return { root, g, tops, smoke, scale };
}
function puffSmoke(ship, t, on = 1) {
  ship.smoke.forEach((m, i) => { const f = ship.tops[i % 2], u = (t * 0.7 + i / 6) % 1; m.visible = on > 0.01;
    m.position.set(f.x - 0.2 - 1.4 * u, f.y + 0.2 + 1.5 * u, 0.02); m.scale.setScalar((0.7 + 1.4 * u) * on); m.material.opacity = 0.8 * (1 - u); });
}
function makeHawke() {
  const g = new THREE.Group(), root = new THREE.Group(); root.add(g); g.scale.setScalar(0.42); scene.add(root);
  poly(g, [[-4.6, 1.1], [-3.9, 0.0], [-3.3, -0.7], [3.4, -0.7], [4.0, 0.2], [4.0, 1.1]], 0x7b828f, 0.06);
  const a = poly(g, [[-3.0, 1.1], [-3.0, 1.75], [2.4, 1.75], [2.4, 1.1]], 0x9aa0ab, 0.05); a.position.z = 0.02;
  const b = poly(g, [[-0.9, 1.75], [-0.9, 2.5], [1.2, 2.5], [1.2, 1.75]], 0x9aa0ab, 0.05); b.position.z = 0.03;
  for (const x of [-0.3, 0.7]) { const f = poly(g, [[x - 0.25, 2.5], [x - 0.22, 3.6], [x + 0.22, 3.6], [x + 0.25, 2.5]], 0x4a505c, 0.05); f.position.z = 0.01; }
  for (const x of [-2.3, 1.9]) { plane(g, 0x4a505c, 0.8, 0.28, x, 1.9, 0.05); lineP(g, [[x - 0.2, 1.95], [x - 1.0, 2.15]], 0.12, 0x2f333c, 0.06); }
  poly(g, [[-4.6, 1.1], [-5.0, 0.55], [-4.2, -0.15]], 0x4a505c, 0.05);                       // espolón
  for (let i = 0; i < 12; i++) plane(g, 0xcfeaf7, 0.13, 0.13, -3.0 + i * 0.5, 0.4, 0.045);
  return { root, g };
}
function makeBoat(hullCol = 0xefe4c8) {
  const g = new THREE.Group(), root = new THREE.Group(); root.add(g); scene.add(root);
  const hull = poly(g, [[-1.65, 0.85], [-1.25, -0.2], [1.25, -0.2], [1.65, 0.85]], hullCol, 0.05); hull.position.z = 0.5;
  const rim = poly(g, [[-1.68, 0.78], [-1.68, 0.88], [1.68, 0.88], [1.68, 0.78]], 0x8f5c33, 0.03); rim.position.z = 0.51;
  block(g, 0x6a4a2a, -1.2, 1.2, -0.3, -0.18, 0.12, -0.12, 0.016);                              // la quilla
  for (let i = 0; i < 5; i++) plane(g, 0xd8d0b8, 0.04, 0.8, -1.0 + i * 0.5, 0.35, 0.52);
  return { root, g };
}

// =====================================================================================
// MAR + PUERTO (de día)
// =====================================================================================
const wcv = document.createElement('canvas'); wcv.width = wcv.height = 256;
{ const g = wcv.getContext('2d'), r = rngf(17); g.fillStyle = '#2f86c9'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#7cc4f0'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 7, x + 28, y); g.stroke(); } }
const wt = new THREE.CanvasTexture(wcv); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(26, 10); wt.colorSpace = THREE.SRGBColorSpace;
surface(scene, wt, 110, 90, 8, -0.02, -24, true);
hills(scene, 0, -34, [[-14, 8, 0x9bc0a5], [-2, 9, 0x8fb7a0], [12, 8, 0x9bc0a5], [26, 8, 0x9bc0a5]]);
for (const [x, y, s] of [[-6, 11, 2.4], [4, 12.5, 2.0], [-1, 10.2, 1.8], [9, 11, 2.2], [-11, 10, 2.0], [16, 11.5, 2.3], [22, 10, 2.0], [-16, 12, 2.2]]) k.cloud(x, y, -30, s);
k.birds([[0, 7, 0], [0, 6.2, 6], [-8, 7.4, 10], [10, 7, 3]], -12);

// --- el muelle (izquierda) ---
{ const dk = tex.planks({ base: '#b08a58', line: '#6a4a2a' }, 12, 2); surface(scene, dk, 12, 4.2, DKX - 0.2, 0.502, 2.1, true);
  block(scene, 0x7a4b2a, DKX - 6.2, DKX + 5.8, 0.0, 0.5, 0.2, 4.2, 0.03);
  for (let x = -6; x <= 5.5; x += 1.5) block(scene, 0x5a3a22, DKX + x - 0.12, DKX + x + 0.12, -0.6, 0.5, 4.25, 4.45, 0.02);
  for (const x of [-4.7, -1.2, 2.4]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.45, 12), flat(0x3a3f4d)), 0.02); b.position.set(DKX + x, 0.72, 0.5); scene.add(b); }
  for (const [x, z] of [[-4.6, 0.9], [4.2, 0.9]]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.75, 14), flat(0x9a6638)), 0.02); b.position.set(DKX + x, 0.88, z); scene.add(b); }
  block(scene, 0xb98a50, DKX + 3.6, DKX + 4.4, 0.5, 1.15, 1.2, 0.5, 0.02); block(scene, 0xc9a06a, DKX - 3.9, DKX - 3.0, 0.5, 1.25, 1.2, 0.4, 0.02);
  const fc = [[-13, -9, 4.4, '#e9c3a8', 1], [-9, -5.4, 5.6, '#f3e2bd', 2], [-5.4, -2.2, 6.6, '#e3cfe6', 3], [-2.2, 1.2, 5.2, '#f1dcb4', 4]];
  for (const [x0, x1, h, wall, seed] of fc) facade(scene, x0 - 3, x1 - 3, h, -22, { wall, seed, roof: '#7a4b3a' });
}
// los barcos amarrados (uno por época; se muestra el que corresponde)
const dockShips = {
  olympic: makeLiner({ scale: 0.6, funnels: 4 }),
  titanic: makeLiner({ scale: 0.6, funnels: 4 }),
  britannic: makeLiner({ scale: 0.6, hull: 0xf4f1e8, stripe: 0x3f9a5a, cross: true, funnels: 4 }),
};
const dockSign = sign('TITANIC', 1.1, 0.3, { bg: '#1e1428', fg: '#ffd23a' }); scene.add(dockSign);
const olSign = sign('OLYMPIC', 1.1, 0.3, { bg: '#1e1428', fg: '#ffd23a' }); scene.add(olSign);

// --- el Britannic en el mar (hook, mina, hélices, final) ---
const brit = makeLiner({ scale: 0.6, hull: 0xf4f1e8, stripe: 0x3f9a5a, cross: true, funnels: 4 });
const propG = new THREE.Group(); brit.g.add(propG); propG.position.set(-4.0, -0.35, -0.1); propG.scale.setScalar(1.5);
{ const hub = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), flat(0x6a707c)), 0.02); propG.add(hub);
  for (let i = 0; i < 4; i++) { const bl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 1.0, 8), flat(0x8a8f99)), 0.02); bl.geometry.translate(0, 0.5, 0); bl.rotation.z = i * PI / 2 + 0.3; bl.position.z = 0.04; propG.add(bl); } }
const mineRing = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat(0xffa43a, { transparent: true })); m.visible = false; scene.add(m); return m; });
const mineSmoke = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat(0x4a4f5a, { transparent: true })); m.visible = false; scene.add(m); return m; });
const column = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 1, 12, 1, true), mat(0xeaf3fb, { transparent: true, side: THREE.DoubleSide })); column.visible = false; scene.add(column);
const splash = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(0xeaf3fb, { transparent: true })); m.visible = false; scene.add(m); return m; });
const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), mat(0xffffff, { transparent: true, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.visible = false; scene.add(m); return m; });

// --- el choque (derecha): el Olympic y el buque de guerra ---
const oly = makeLiner({ scale: 0.5, funnels: 4 }); const hawke = makeHawke(); hawke.g.scale.setScalar(0.34);
const hole = poly(oly.g, [[3.0, 0.9], [3.35, 0.6], [3.15, 0.3], [3.5, 0.0], [3.2, -0.2], [2.7, 0.0], [2.8, 0.45], [2.55, 0.7]], 0x2a1a14, 0.04); hole.position.z = 0.05;
const crashPuff = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mat(0xe6e3dc, { transparent: true })); m.visible = false; scene.add(m); return m; });
const wake = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.03), mat(0xffffff, { transparent: true })); m.visible = false; scene.add(m); return m; });
// plataforma (cubierta baja) desde donde ella mira
const PY = 0.9;
{ const dk = tex.planks({ base: '#b08a58', line: '#6a4a2a' }, 4, 2); surface(scene, dk, 3.6, 3.4, PLX, PY + 0.002, 3.1, true);
  block(scene, 0x7a4b2a, PLX - 1.8, PLX + 1.8, PY - 0.4, PY, 1.4, 4.8, 0.03);
  for (let i = 0; i <= 6; i++) block(scene, 0xf4f1e8, PLX - 1.8 + i * 0.6 - 0.04, PLX - 1.8 + i * 0.6 + 0.04, PY, PY + 0.9, 1.46, 1.54, 0.014);
  block(scene, 0xf4f1e8, PLX - 1.84, PLX + 1.84, PY + 0.86, PY + 0.96, 1.42, 1.58, 0.016); }

// --- el bote del hundimiento (de día) y el que la rescata ---
const boatD = makeBoat(), boatR = makeBoat(0xe8dcc0);
const keelStars = [0, 1, 2].map(() => glyph('✦', '#ffd23a', 0.34));
const bump = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), flat(0xd6564a)), 0.012); bump.visible = false; scene.add(bump);

// =====================================================================================
// NOCHE (x = NX): costado del barco, bote 16 colgando, mar, estrellas, el Titanic hundiéndose
// =====================================================================================
{ picture(scene, 80, 44, NX + 6, 12, -22, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b1230'); gr.addColorStop(0.7, '#27386a'); gr.addColorStop(1, '#4a5f94'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, 128);
  const r = rngf(7); for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.04 + r() * 0.05, 8), mat(0xfff3c4)); m.position.set(NX - 12 + r() * 36, 3 + r() * 14, -21.5); scene.add(m); }
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1.2, 28), mat(0xfff1c4)); moon.position.set(NX + 3, 9, -21.4); scene.add(moon);
  const ncv = document.createElement('canvas'); ncv.width = ncv.height = 256; const g = ncv.getContext('2d'), r2 = rngf(23); g.fillStyle = '#16305a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#3d6aa8'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const x = r2() * 256, y = r2() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 7, x + 28, y); g.stroke(); }
  const nt = new THREE.CanvasTexture(ncv); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.repeat.set(24, 10); nt.colorSpace = THREE.SRGBColorSpace; window.nt = nt;
  surface(scene, nt, 80, 90, NX + 6, -0.02, -24, true); }
const NH = new THREE.Group(); scene.add(NH);                       // el costado del barco, el bote cuelga adelante
plane(NH, 0x5d6b88, 15, 8, NX - 3.2, 4.0, -1.0);
for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) plane(NH, 0xffd98a, 0.3, 0.42, NX - 10 + i * 0.9, 1.0 + r * 1.7, -0.97);
plane(NH, 0x1e1428, 15, 0.1, NX - 3.2, 7.95, -0.96);
{ const dk = tex.planks({ base: '#9a7a4e', line: '#5f452a' }, 4, 2); surface(NH, dk, 7.0, 2.8, NX - 4.8, 1.95, 0.4, true); block(NH, 0x6a4a2a, NX - 8.3, NX - 1.3, 1.62, 1.95, -0.9, 1.7, 0.03);
  lineP(NH, [[NX - 8.3, 2.95], [NX - 1.3, 2.95]], 0.07, 0xf4f1e8, -0.8); for (let i = 0; i < 8; i++) lineP(NH, [[NX - 8.1 + i, 1.95], [NX - 8.1 + i, 2.95]], 0.05, 0xf4f1e8, -0.8); }
block(NH, 0x3a3f4d, NX - 2.4, NX + 2.4, 5.0, 5.2, -0.8, -0.5, 0.02);
const ropes = [-1, 1].map(() => { const m = plane(scene, 0x2a1d12, 0.05, 1, 0, 0, 0.0); return m; });
const boatN = makeBoat(0xefe4c8);
const titN = makeLiner({ scale: 0.6, funnels: 4, night: true }), carp = makeLiner({ scale: 0.36, funnels: 2, hull: 0x15171c, night: true });

// =====================================================================================
// PERSONAJES
// =====================================================================================
const mk = o => { const t = makeToon(o); scene.add(t.root); return t; };
function dressViolet(t, hair, cap = true) {
  const bun = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), flat(hair)), 0.016); bun.position.set(0, 0.2, -0.22); t.head.add(bun);
  if (cap) { const cp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 20), flat(0xf4f1e8)), 0.012); cp.position.set(0, 0.28, 0.02); cp.rotation.x = -0.15; t.head.add(cp); }
  const skirt = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.34, 22, 1, true), flat(0x2c4f7c, { side: THREE.DoubleSide })), 0.014); skirt.position.y = 0.46; t.root.children[0].add(skirt);
  return t;
}
const vio = dressViolet(mk({ shirt: 0x2c4f7c, hair: 0x3a2418, detail: ['collar', 'buttons', 'apron'], trim: 0xffffff }), 0x3a2418);
const vioOld = dressViolet(mk({ shirt: 0x7a5a8a, hair: 0xe0e0e6, skin: 0xefc9a6, detail: ['collar', 'buttons'], trim: 0xf4f1e8 }), 0xe0e0e6);
const officer = mk({ shirt: 0x23366b, hair: 0x4a3222, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['buttons', 'badge', 'belt'] });
const mother = dressViolet(mk({ shirt: 0x8a3f5c, hair: 0x23262d, detail: ['collar'], trim: 0xf4f1e8 }), 0x23262d, false);
const ext = [
  mk({ shirt: 0x8a6bbf, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x2b2f3a, band: 0x15171c }, detail: ['buttons'] }),
  mk({ shirt: 0xc8553d, hair: 0x9aa0a8, mustache: true, detail: ['buttons', 'belt'] }),
  mk({ shirt: 0xe0a030, hair: 0x23262d, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['apron'], trim: 0x9aa0a8 }),
  mk({ shirt: 0x3b82c4, hair: 0xc98a3a, detail: ['collar'] }),
];
const crew = [mk({ shirt: 0xf1f2f4, hair: 0x3a2a1c, detail: ['stripes'] }), mk({ shirt: 0x7fb2e0, hair: 0x23262d, mustache: true, detail: ['belt'] })];
const Pz = (toon, o, t, kk) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, 0.4 + kk * 0.7), ...o }, t, kk)); };
const hide = (...ts) => ts.forEach(a => (Array.isArray(a) ? a : [a]).forEach(x => { x.root.visible = false; }));
const lifebuoy = new THREE.Group(); vio.root.children[0].add(lifebuoy);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.09, 10, 28), flat(0xd8352a)), 0.016); ring.rotation.x = PI / 2; lifebuoy.add(ring);
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.094, 8, 10, 0.7), flat(0xffffff)); w.rotation.x = PI / 2; w.rotation.z = i * PI / 2 + 0.4; lifebuoy.add(w); }
  lifebuoy.position.y = 0.82; }
const bag = new THREE.Group(); scene.add(bag); block(bag, 0x9a6638, -0.17, 0.17, -0.3, -0.06, 0.07, -0.07, 0.016); block(bag, 0x23262d, -0.05, 0.05, -0.06, -0.01, 0.02, -0.02, 0.01);
const baby = new THREE.Group(); scene.add(baby);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), flat(0xf4f1e8)), 0.012); b.scale.set(1.3, 0.8, 0.9); baby.add(b); const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), flat(0xf6d2ae)), 0.01); h.position.set(-0.12, 0.03, 0.02); baby.add(h);
  for (const dy of [0.02, -0.02]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.014, 8), INK); e.position.set(-0.2, 0.05 + dy * 0, 0.1); } }
const tray = new THREE.Group(); scene.add(tray);
{ const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), flat(0xdfe3ea)), 0.014); tray.add(d); const gl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.12, 10), flat(0xcfeaf7)), 0.01); gl.position.set(0.06, 0.07, 0); tray.add(gl); tray.userData.gl = gl; }
const Hd = { v: V(0, 0, 0) };
const walker1 = k.walker({ toon: { shirt: 0xb5654a, hair: 0x23262d, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['buttons'] }, cx: DKX + 5.2, z: 0.6, speed: 0.4, off: 1, dir: -1, span: 5 });

// ---------- estados ----------
const T_DOCK1 = 6.9, T_COL = c[2], T_DOCK2 = c[3], T_NIGHT = at('cuatro', c[3]) - 0.1, T_DOCK3 = c[7], T_SEA = c[8];
const HOOK2 = T.barcos - 0.3, T_OLD = c[11], T_SEAEND = at('sobrevive', c[10]) + 1.2;
const SEA_X = 0.0;
function britState(t) {                       // 0 = entera, 1 = muy hundida
  if (t < 10) return { u: 0.35 + 0.3 * prog(t, 0, 8), mode: 'hook' };
  if (t >= HOOK2 && t > 50) return { u: 0.35 + 0.3 * prog(t, HOOK2, HOOK2 + 8), mode: 'hook' };
  return { u: prog(t, T.estalla, T.estalla + 8), mode: 'real' };
}

// =====================================================================================
// POSES
// =====================================================================================
const jumpT = T.salta + 0.05, hitT = T.golpea - 0.1;
const SHIP_RIGHT = 8.0;                       // lugar de la persona en cada decorado
function poseCast(t) {
  hide(vio, vioOld, officer, mother, ext, crew);
  bag.visible = false; baby.visible = false; tray.visible = false; lifebuoy.visible = false; bump.visible = false; keelStars.forEach(m => { m.visible = false; });
  let p, kk = 0;
  const bx = 0.0;
  // ----- 0 .. 6.9 y 54.9+ : flotando en el salvavidas -----
  const hook = t < T_DOCK1 || t >= HOOK2;
  if (hook) {
    const tt = t < 10 ? t : t - (HOOK2), w = 0.04 * Math.sin(t * 1.9);
    lifebuoy.visible = true;
    p = { x: 0, z: 1.0, y: -0.64 + w, face: 0.0, look: V(0, 1.5, 9), squash: breathe(t), handL: V(-0.43, 0.24 + w, 1.2), handR: V(0.43, 0.24 + w, 1.2), wL: 1, wR: 1, tilt: 0.05 * Math.sin(t * 1.3),
      ...(t < 10 ? moodAt(t, [[0, 'neutral'], [T.tercera - 0.2, 'worried'], [T.sobreviva - 0.3, 'sly']]) : moodAt(t, [[0, 'neutral'], [T.ella - 0.3, 'sly']])) };
    if (t >= T.raro - 0.2 && t < T_DOCK1) { p.handR = V(0.55 + 0.05 * Math.sin(t * 9), 1.25, 1.3); p.wR = win(t, T.raro - 0.2, T_DOCK1, 0.2); }
    Pz(vio, p, t, 0);
  } else if (t < T_COL) {                                  // ----- muelle: sube al Olympic -----
    const wlk = go(t, T_DOCK1, T_DOCK1 + 1.4, DKX - 3.0, DKX - 0.3, 0.46);
    p = { ...wlk, z: 1.9, y: 0.5, handR: V(wlk.x + 0.35, 0.78, 2.0), wR: 1, mood: 'happy' };
    if (t > T_DOCK1 + 1.45) { p.face = lerp(PI / 2, 0.35, prog(t, T_DOCK1 + 1.45, T_DOCK1 + 1.8)); p.look = V(DKX - 0.5, 1.5, 8); p.handR = V(DKX - 0.3 + 0.4, 0.78, 2.0); }
    bag.visible = true; Pz(vio, p, t, 0);
    vio.hand(1, bag.position); bag.position.y += 0.02;
  } else if (t < T_DOCK2) {                                // ----- cubierta alta, el choque -----
    const hitS = OLY_HIT;
    const startle = prog(t, hitS, hitS + 0.15), calm = prog(t, T.nadie - 0.2, T.nadie + 0.2);
    p = { x: PLX, z: 3.2, y: PY + hop(t, hitS, 0.18, 0.35) + hop(t, T.nadie + 0.1, 0.12, 0.35), face: -0.15, look: t < hitS ? V(PLX + 1.8, 1.0, -1.5) : t < T.nadie - 0.2 ? V(PLX + 2.2, 0.8, -1.5) : V(PLX, 2.2, 9), squash: breathe(t) * settle(t, hitS + 0.05, 0.14),
      handR: V(PLX + 0.32, PY + 0.85 + 0.03 * Math.sin(t * 5), 3.45), wR: 1, handL: V(PLX - 0.3, PY + 0.5 + 0.1 * startle, 3.5), wL: startle,
      ...moodAt(t, [[0, 'neutral'], [hitS - 0.05, 'surprised'], [T.nadie - 0.1, 'happy']]) };
    tray.visible = true; vio.hand(1, tray.position); tray.position.y += 0.07; tray.userData.gl.position.y = 0.07 + 0.3 * win(t, hitS, hitS + 0.5, 0.2);
    Pz(vio, p, t, 0);
  } else if (t < T_NIGHT) {                                // ----- muelle: el Titanic -----
    const arrive = T_DOCK2 + 1.1, wlk = go(t, T_DOCK2, arrive, DKX - 2.4, DKX - 0.3, 0.46);
    p = t < arrive + 0.1 ? { ...wlk, z: 1.9, y: 0.5, handR: V(wlk.x + 0.35, 0.78, 2.0), wR: 1, mood: 'happy' }
      : { x: DKX - 0.3, z: 1.9, y: 0.5, face: 0.25, squash: breathe(t) * settle(t, arrive), look: t < T.insum - 0.4 ? V(DKX + 1.2, 3.6, 4) : V(DKX - 0.3, 1.4, 9), handR: V(DKX - 0.3 + 0.4, 0.78, 2.0), wR: 1, tilt: -0.08 * Math.sin(t * 2),
        y2: 0, ...moodAt(t, [[0, 'happy'], [T.empieza + 0.3, 'surprised'], [T.insum, 'sly'], [T.cuatro, 'neutral']]) };
    delete p.y2; bag.visible = true; Pz(vio, p, t, 0); vio.hand(1, bag.position); bag.position.y += 0.02;
  } else if (t < T_DOCK3) {                                // ----- noche: ledge, bote 16 -----
    nightCast(t);
  } else if (t < T_SEA) {                                  // ----- muelle: el Britannic -----
    const arrive = T_DOCK3 + 1.2, wlk = go(t, T_DOCK3, arrive, DKX - 2.4, DKX - 0.3, 0.46), up = win(t, T.vuelve + 0.1, T.vuelve + 0.5, 0.15);
    p = t < arrive + 0.1 ? { ...wlk, z: 1.9, y: 0.5, handR: V(wlk.x + 0.35, 0.78, 2.0), wR: 1, mood: 'happy' }
      : { x: DKX - 0.3, z: 1.9, y: 0.5 + hop(t, T.vuelve + 0.05, 0.14, 0.4), face: 0.3, squash: breathe(t) * settle(t, arrive), look: t < T.hospital - 0.4 ? V(DKX + 1.0, 2.0, 5) : V(DKX - 0.3, 1.4, 9), handR: V(DKX - 0.3 + 0.4, 0.78, 2.0), wR: 1,
        ...moodAt(t, [[0, 'happy'], [T.vuelve, 'neutral'], [T.hospital, 'happy']]) };
    bag.visible = true; Pz(vio, p, t, 0); vio.hand(1, bag.position); bag.position.y += 0.02;
  } else if (t < T_SEAEND) {                               // ----- mina, bote, hélices, salto, rescate -----
    seaBoatCast(t);
  } else if (t < T_OLD) {
    dockWork(t);
  } else if (t < HOOK2) {
    dockOld(t);
  }
}
const OLY_HIT = T.choca + 0.05;
function dockWork(t) {                                     // trabajando en barcos hasta 1950
  const wlk = go(t, T.sobrevive + 1.2, T.sobrevive + 2.7, DKX - 2.4, DKX - 0.3, 0.46);
  const p = t < T.sobrevive + 2.8 ? { ...wlk, z: 1.9, y: 0.5, handR: V(wlk.x + 0.35, 0.78, 2.0), wR: 1, mood: 'happy' }
    : { x: DKX - 0.3, z: 1.9, y: 0.5 + hop(t, T.sobrevive + 3.0, 0.14, 0.4), face: 0.3, squash: breathe(t), look: V(DKX - 0.3, 1.4, 9), handR: V(DKX - 0.3 + 0.4, 0.78, 2.0), wR: 1, mood: 'happy' };
  bag.visible = true; Pz(vio, p, t, 0); vio.hand(1, bag.position); bag.position.y += 0.02;
}
function dockOld(t) {
  const p = { x: DKX + 0.2, z: 2.2, y: 0.5, face: 0.25, squash: breathe(t), look: t < T.tierra ? V(DKX + 3, 1.6, 8) : V(DKX + 0.2, 1.4, 9), tilt: 0.06 * Math.sin(t * 1.5), lean: 0.06,
    handL: V(DKX + 0.2 - 0.35, 0.95, 2.4), wL: 1, handR: V(DKX + 0.2 + 0.4, 0.95 + 0.04 * Math.sin(t * 2), 2.4), wR: 1, ...moodAt(t, [[0, 'happy']]) };
  Pz(vioOld, p, t, 3);
}
const SWX = 1.7, BOAT_T0 = T.hundirse - 0.5;
const boatX = t => lerp(1.2, -0.05, sm(lin(t, T.empieza9 + 0.6, jumpT))) + 0.03 * Math.sin(t * 2.4) + 0.55 * sm(lin(t, hitT - 0.9, hitT + 0.5));
function seaBoatCast(t) {
  // el bote y su gente: se hunde el barco, se acercan a las hélices, ella salta hacia la derecha, se golpea, la rescatan
  const o = boatPos, bx0 = boatX(jumpT);
  if (t >= BOAT_T0 && t < jumpT) {
    Pz(vio, { x: o.x - 0.3, z: o.z, y: o.y + 0.4, face: 0.0, look: t < T.helices - 0.3 ? V(o.x + 3, 1.5, 4) : V(o.x - 1.5, 1.6, 4), squash: breathe(t), handL: V(o.x - 0.5, o.y + 1.35, o.z + 0.3), handR: V(o.x - 0.1, o.y + 1.35, o.z + 0.3), wL: 1, wR: 1,
      ...moodAt(t, [[0, 'neutral'], [T.mina - 0.1, 'surprised'], [T.empieza9 + 0.2, 'worried']]), tilt: 0.1 * Math.sin(t * 3) }, t, 0);
  } else if (t >= jumpT && t < jumpT + 0.8) {
    const u = (t - jumpT) / 0.8;
    Pz(vio, { x: lerp(bx0 - 0.3, SWX, u), z: o.z + 0.4, y: o.y + 0.4 + 1.0 * 4 * u * (1 - u) - 1.45 * u * u, face: 0.3, look: V(SWX + 2, 1, 5), squash: 1, handL: V(lerp(bx0 - 0.6, SWX - 0.4, u), 2.2, o.z + 0.8), handR: V(lerp(bx0 + 0.0, SWX + 0.4, u), 2.1, o.z + 0.8), wL: 1, wR: 1, mood: 'surprised', lean: 0.15 }, t, 0);
  } else if (t >= jumpT + 0.8 && t < T_SEAEND) {
    const rise = prog(t, T.sobrevive + 0.5, T.sobrevive + 1.1), bob = 0.05 * Math.sin(t * 2.6);
    const ux = SWX - 0.3 * rise;
    Pz(vio, { x: ux, z: 0.9, y: -1.15 + bob + 0.2 * rise, face: -0.1, look: V(ux, 1.2, 9), squash: 1, handL: V(ux - 0.5, 1.15 + 0.1 * Math.sin(t * 4), 1.1), handR: V(ux + 0.5, 1.15 + 0.1 * Math.cos(t * 4), 1.1), wL: 1, wR: 1,
      ...moodAt(t, [[0, 'surprised'], [hitT + 0.9, 'worried'], [T.sobrevive, 'happy']]) }, t, 0);
    vio.head.getWorldPosition(tmp2);
    bump.visible = t >= hitT && t < T.sobrevive + 0.4; bump.position.set(tmp2.x - 0.22, tmp2.y + 0.18, tmp2.z + 0.2);
    keelStars.forEach((m, i) => { const ang = t * 4 + i * 2.09, kk2 = popIn(t, hitT, hitT + 1.9); glyphAt(m, tmp2, Math.cos(ang) * 0.42, 0.5 + 0.07 * Math.sin(ang), kk2, 0.4 * i); });
  }
  if (t >= BOAT_T0 && t < hitT - 1.0) [0, 1].forEach(i => {
    const x = o.x + (i ? 0.75 : -0.85), mix = t >= T.helices - 0.3 ? 1 : 0;
    Pz(ext[i], { x, z: o.z, y: o.y + 0.4, face: i ? -0.3 : 0.3, look: V(x, 1.4, 9), squash: breathe(t, i), handL: V(x - 0.3, o.y + 1.35 + 0.12 * Math.sin(t * 6 + i) * mix, o.z + 0.3), handR: V(x + 0.3, o.y + 1.35, o.z + 0.3), wL: 1, wR: 1,
      ...moodAt(t, [[0, 'neutral'], [T.mina, 'surprised'], [T.empieza9 + 0.3, 'worried']]) }, t, 11 + i);
  });
  if (t >= T.sobrevive - 0.2 && t < T_SEAEND - 0.1) {                       // los que la rescatan en el otro bote
    const r = rescuePos, grab = back(lin(t, T.sobrevive + 0.1, T.sobrevive + 0.6)), ux = SWX - 0.3 * prog(t, T.sobrevive + 0.5, T.sobrevive + 1.1);
    crew.forEach((cw, i) => { const x = r.x + (i ? 0.7 : -0.5); Pz(cw, { x, z: r.z, y: r.y + 0.4, face: i ? -0.5 : 0.5, look: V(ux, 0.8, 3), squash: breathe(t, i), lean: 0.1 * grab, handL: V(ux + (i ? 0.45 : -0.45), lerp(1.6, 0.6, grab), r.z + 0.5), handR: V(ux + (i ? 0.1 : -0.1), lerp(1.6, 0.6, grab), r.z + 0.5), wL: 1, wR: 1, mood: 'effort' }, t, 20 + i); });
  }
}
const boatPos = V(1.2, 0.08, -2.2), rescuePos = V(SWX + 0.8, 0.08, -0.6);

// ---------- noche ----------
const NBX = NX, boatY = t => t < T.bajar + 2.2 ? 1.95 : 1.95 - 1.85 * sm(lin(t, T.bajar + 2.2, T.rescate - 0.3));
function nightCast(t) {
  const by = boatY(t), lowering = t >= T.bajar + 2.2;
  // los pasajeros suben al bote desde el borde
  const stand = 0, x0 = NX - 3.4;
  if (t < T.mandan + 0.8) {
    const gx = NX - 3.3, point = win(t, T.mandan - 0.2, T.mandan + 1.4, 0.2), wave = win(t, T.guia, T.cubierta + 0.3, 0.2);
    const p = { x: gx, z: 0.5, y: 1.95 + hop(t, T.guia + 0.2, 0.1, 0.4), face: 0.35, look: V(NX - 1.0, 3.4, 4), squash: breathe(t) * settle(t, T.guia + 0.5, 0.1), lean: -0.05,
      handR: point > 0.05 ? V(gx + 0.8, 3.0, 0.6) : V(gx + 0.6 + 0.12 * Math.sin(t * 7), 2.9 + 0.1 * Math.sin(t * 5), 0.6), wR: Math.max(point, wave), handL: V(gx - 0.3, 3.0, 0.6), wL: 0.0, ...moodAt(t, [[0, 'neutral'], [T.guia, 'happy'], [T.mandan, 'worried']]) };
    p.handL = talk(t, gx, 0.5, -1); p.wL = 0.7;
    Pz(vio, p, t, 0);
    // pasajeros que caminan hacia el bote (se suben uno por uno)
    [0, 1, 2].forEach(i => {
      const tt0 = T.guia - 0.6 + 0.55 * i, tt1 = tt0 + 1.5, x = lerp(NX - 7.2, NX - 1.7 + 0.3 * i - 0.2 * (i === 2 ? 1 : 0), lin(t, tt0, tt1));
      const inBoat = t > tt1 + 0.1, gx2 = NX - 0.9 + 0.7 * i - 0.5;
      if (t < tt0 - 0.1) return;
      const o = inBoat ? { x: NX - 0.7 + 0.7 * i, z: 0.0, y: by + 0.4, face: -0.3, look: V(NX, 1.8, 9), squash: breathe(t, i), mood: 'worried', handL: V(NX - 0.9 + 0.7 * i, by + 1.1, 0.3), handR: V(NX - 0.5 + 0.7 * i, by + 1.1, 0.3), wL: 1, wR: 1 }
        : { ...go(t, tt0, tt1, NX - 7.2, NX - 1.6, 0.34), y: 1.95, z: -0.3 - 0.1 * i, look: V(x + 1.5, 3.3, 3.2), mood: 'worried' };
      if (inBoat) o.mix = 0; Pz(ext[i], o, t, 30 + i);
    });
  } else {
    const inBoat = true, vx = NX + 0.15 - 0.3, vy = by + 0.4;
    const hop1 = t < T.mandan + 1.5 ? 1 : 0;
    const takeT = T.mujer + 0.9, mx = NX + 0.85;
    // Violet en el bote con el bebé
    const getBaby = prog(t, T.bebe, T.brazos), gave = prog(t, takeT, takeT + 0.35);
    const hL = V(vx - 0.2, vy + 0.95, 0.35), hR = V(vx + 0.2, vy + 0.95, 0.35);
    const p = { x: vx, z: 0.1, y: vy + hop(t, T.mandan + 0.9, 0.2, 0.45), face: 0.3, squash: breathe(t) * settle(t, T.bebe + 0.1, 0.1), look: t < T.bebe ? V(NX - 1.5, vy + 1.3, 3) : V(vx, vy + 0.7, 3.2), tilt: 0.06 * Math.sin(t * 1.6),
      handL: hL, handR: hR, wL: gave < 0.5 ? back(getBaby) : 1 - gave * 0.0, wR: gave < 0.5 ? back(getBaby) : 1,
      ...moodAt(t, [[0, 'neutral'], [T.pasa6 + 0.1, 'surprised'], [T.bebe + 0.6, 'worried'], [takeT + 0.2, 'surprised'], [T.gracias - 0.3, 'worried']]) };
    if (t >= T.mandan + 0.8 && t < T.pasa6 - 0.1) p.look = V(NX - 1.5, vy + 1.3, 3);
    Pz(vio, p, t, 0);
    // el oficial en el borde: entrega el bebé
    const give = back(lin(t, T.oficial + 0.3, T.bebe + 0.4));
    if (t < T.bajar + 2.2) {
      const ox = NX - 1.9;
      Pz(officer, { x: ox, z: 0.3, y: 1.95, face: 0.55, look: V(NX - 0.2, 3.2, 3), squash: breathe(t, 2), handR: V(lerp(ox + 0.25, NX - 0.62, give), 3.05, 0.5), wR: give, handL: V(ox + 0.1, 3.0, 0.55), wL: give, ...moodAt(t, [[0, 'neutral'], [T.oficial, 'worried']]) }, t, 5);
    }
    // el bebé
    baby.visible = true;
    if (t < T.brazos) { officer.hand(1, tmp2); baby.position.set(lerp(NX - 1.5, NX - 0.55, give), 3.05, 0.55); }
    else if (gave < 0.01) baby.position.set(vx, vy + 1.0, 0.5);
    else baby.position.set(lerp(vx, mx - 0.15, gave), vy + 1.0, 0.5);
    baby.rotation.z = 0.4 * Math.sin(t * 3);
    // la madre
    const takes = back(lin(t, T.mujer + 0.5, takeT + 0.2));
    if (t >= T.bajar - 0.2) {
      Pz(mother, { x: mx, z: 0.0, y: vy, face: -0.55, look: V(vx, vy + 1.0, 3), squash: breathe(t, 4), handL: V(lerp(mx - 0.25, vx + 0.3, takes), vy + 1.1, 0.4), handR: V(lerp(mx + 0.2, vx + 0.45, takes), vy + 1.0, 0.4), wL: t > T.rescate ? takes : 0.0, wR: t > T.rescate ? takes : 0.0, tilt: 0.1 * Math.sin(t * 3),
        ...moodAt(t, [[0, 'worried'], [T.mujer, 'surprised'], [takeT + 0.4, 'worried']]) }, t, 6);
      if (t > takeT + 0.3) { baby.position.set(mx - 0.3, vy + 1.05, 0.45); }
    }
  }
}

// ---------- puestas en escena de cosas ----------
function placeNight(t) {
  const night = t >= T_NIGHT - 0.2 && t < T_DOCK3 + 0.0;
  NH.visible = night && t < T.rescate - 0.3 + 0.0;
  const by = boatY(t), bt = t < T.mujer - 0.6;
  boatN.root.visible = night && t >= T.guia - 1.0;
  const bob = t > T.rescate ? 0.04 * Math.sin(t * 1.8) : 0;
  boatN.root.position.set(t < T.rescate - 0.3 ? NX : NX + 0.0, by + bob, 0); boatN.root.rotation.z = t > T.rescate ? 0.04 * Math.sin(t * 1.5) : 0.015 * Math.sin(t * 1.2);
  ropes.forEach((r, i) => { r.visible = night && t >= T.guia - 1.0 && t < T.rescate - 0.3; const x = NX + (i ? 1.45 : -1.45), len = 5.0 - by - 0.8; r.scale.set(1, Math.max(len, 0.01), 1); r.position.set(x, by + 0.8 + len / 2, 0.38); });
  // el Titanic hundiéndose de noche (lejos)
  const u = prog(t, T_NIGHT, T.rescate + 4);
  titN.root.visible = night; titN.root.position.set(NX + 10.5 - 0.4 * u, -0.25 - 2.6 * sm(prog(t, T_NIGHT + 1.0, T.rescate + 4)), -7); titN.root.rotation.z = -0.1 - 0.6 * sm(prog(t, T_NIGHT, T.rescate + 4)) - 0.015 * Math.sin(t);
  puffSmoke(titN, t, night ? 1 : 0);
  carp.root.visible = night && t >= T.rescate - 1.0;
  carp.root.position.set(lerp(NX + 4.6, NX + 2.7, sm(lin(t, T.rescate - 1.0, T.gracias + 1.0))), 0, -5); puffSmoke(carp, t, carp.root.visible ? 1 : 0);
}
function placeDay(t) {
  // barcos amarrados
  const dockSh = t >= T_DOCK1 && t < T_COL ? 'olympic' : t >= T_DOCK2 && t < T_NIGHT ? 'titanic' : t >= T_DOCK3 && t < T_SEA ? 'britannic' : t >= T_SEAEND - 0.2 && t < HOOK2 ? 'olympic' : '';
  const dockShow = dockSh !== '';
  for (const [name, s] of Object.entries(dockShips)) { const on = dockShow && name === dockSh; s.root.visible = on; s.root.position.set(DKX + 0.5, 0, -1.7); puffSmoke(s, t, on ? 1 : 0); }
  // al final el barco amarrado parte rumbo al mar
  if (t >= T_OLD && t < HOOK2) { const u = lin(t, T_OLD, HOOK2); dockShips.olympic.root.position.x = DKX + 0.5 + 0.2 + 9 * u * u; }
  dockSign.visible = dockShow && dockSh === 'titanic'; dockSign.position.set(DKX + 0.5, 2.05, -1.55);
  olSign.visible = dockShow && dockSh === 'olympic' && t < T_COL; olSign.position.set(DKX + 0.5, 2.05, -1.55);
  // Britannic en el mar
  const st = britState(t), seaOn = t < T_DOCK1 || (t >= T_SEA && t < T_SEAEND + 0.2) || t >= HOOK2;
  brit.root.visible = seaOn;
  if (st.mode === 'hook') {
    const u = st.u; brit.root.position.set(1.3 + 0.0 * u, -0.35 * u * 2.0 + 0.0, -4.0); brit.root.rotation.z = -0.05 - 0.5 * (u - 0.35) * 1.0 - 0.1;
    brit.g.position.y = 0; puffSmoke(brit, t, 1);
  } else {
    const u = st.u;                       // 0 = recién entera, 1 = muy hundida
    const settleU = t < T.estalla ? 0 : 1;
    const tilt = -0.03 * Math.sin(t * 1.5) - 0.5 * sm(lin(t, T.estalla + 0.3, T.hundirse + 1.2));
    brit.root.position.set(0.4, -0.15 * sm(lin(t, T.estalla + 0.3, T.hundirse + 1.6)) - 0.15 * sm(lin(t, T.hundirse + 1.6, T.golpea)), -3.2); brit.root.rotation.z = tilt; puffSmoke(brit, t, 1 - 0.4 * settleU);
  }
  propG.rotation.z = t * 14;
  // mina: llamarada gradual + columna de agua
  { const u = lin(t, T.mina + 0.1, T.mina + 1.1), gone = t > T.hundirse + 0.5;
    mineRing.forEach((m, i) => { const a = i * 0.8 + 0.5, v = clamp(u * 1.4 - i * 0.06, 0, 1); m.visible = v > 0 && v < 1; if (!m.visible) return; m.position.set(1.4 + Math.cos(a) * 0.8 * v, 0.1 + 0.9 * v + 0.3 * Math.sin(a), -2.6 + 0.2 * Math.sin(a)); m.scale.setScalar(0.8 + 2.4 * v); m.material.opacity = 0.85 * (1 - v * v); });
    mineSmoke.forEach((m, i) => { const v = clamp((t - T.mina - 0.3 - 0.06 * i) / 1.8, 0, 1); m.visible = v > 0 && v < 1; if (!m.visible) return; m.position.set(1.2 + 0.2 * i - 0.5, 0.6 + 2.2 * v, -2.5); m.scale.setScalar(0.9 + 2.2 * v); m.material.opacity = 0.75 * (1 - v); });
    const cv = clamp((t - T.mina) / 0.9, 0, 1); column.visible = cv > 0 && cv < 1; column.position.set(1.5, 0.5 * (0.2 + 3.2 * cv), -2.7); column.scale.set(1.8, 0.2 + 3.2 * cv, 1.8); column.material.opacity = 0.9 * (1 - cv * cv); }
  // el choque
  { const hitS = OLY_HIT, arrive = clamp(lin(t, T_COL - 0.2, hitS), 0, 1), after = t - hitS;
    oly.root.visible = t >= T_COL - 0.3 && t < T_DOCK2; hawke.root.visible = oly.root.visible;
    const rock = t > hitS ? 0.05 * Math.exp(-3 * after) * Math.sin(after * 11) : 0;
    oly.root.position.set(OLX, 0.03 * Math.sin(t * 2.2) + 0.03 * Math.exp(-5 * Math.max(after, 0)) * Math.sin(after * 20), -3.2); oly.root.rotation.z = rock;
    const hx = lerp(OLX + 7.2, OLX + 2.0, sm(arrive)) + (t > hitS ? 0.12 * Math.exp(-4 * after) * Math.cos(after * 9) : 0);
    hawke.root.position.set(hx, 0.02 * Math.sin(t * 2.7), -2.4); hawke.root.rotation.z = rock * 0.6;
    hole.visible = t > hitS + 0.05;
    crashPuff.forEach((m, i) => { const v = (t - hitS - 0.03 * i) / 1.2; m.visible = v > 0 && v < 1; if (!m.visible) return; m.position.set(OLX + 1.3 + [-0.5, 0.3, 0.7, -0.2, 0.5, -0.7][i] * (0.4 + v), 0.5 + [0.1, 0.5, 0.0, 0.8, 0.4, 0.3][i] + 0.9 * v, -1.9 + 0.05 * i); m.scale.setScalar(0.5 + 1.5 * v); m.material.opacity = 0.9 * (1 - v); });
    wake.forEach((m, i) => { m.visible = oly.root.visible && t < hitS; if (!m.visible) return; m.position.set(hx + 1.4 + 0.15 * i + 0.1 * Math.sin(t * 8 + i), 0.04, -1.0 + 0.1 * i); m.material.opacity = 0.7; }); }
  // el bote del hundimiento (de día) y el de rescate
  { const seaB = t >= BOAT_T0 && t < T_SEAEND;
    const bx = boatX(t), by = 0.08 + 0.05 * Math.sin(t * 2.0) + 0.04 * Math.sin(t * 5);
    boatPos.set(bx, by, -2.2);
    boatD.root.visible = seaB; boatD.root.position.set(bx, by, -2.2);
    const flip = sm(lin(t, hitT - 0.9, hitT + 0.4));
    boatD.root.rotation.z = 0.06 * Math.sin(t * 2.2) * (1 - flip) + (t > jumpT + 0.2 ? -0.25 * sm(lin(t, jumpT + 0.2, hitT - 0.9)) : 0) * (1 - flip) + 2.9 * flip;
    boatD.root.position.y = by + 0.25 * flip;
    boatR.root.visible = t >= T.sobrevive - 0.3 && t < T_SEAEND; boatR.root.position.set(SWX + 0.8 + 1.8 * (1 - sm(lin(t, T.sobrevive - 0.3, T.sobrevive + 0.4))), 0.08 + 0.03 * Math.sin(t * 2), -0.6);
    rescuePos.set(boatR.root.position.x, boatR.root.position.y, -0.6);
    splash.forEach((m, i) => { const v = (t - (jumpT + 0.7) - 0.02 * i) / 0.8; m.visible = v > 0 && v < 1; if (!m.visible) return; const a = (i / 14) * PI + 0.1; m.position.set(SWX + Math.cos(a) * 0.5 * v, 0.1 + 0.9 * Math.sin(a) * v * (1 - v) * 3, 0.95 + 0.1 * Math.sin(i)); m.material.opacity = 1 - v; });
    rings.forEach((m, i) => { const v = (t - (jumpT + 0.7) - 0.15 * i) / 1.1; m.visible = v > 0 && v < 1; if (!m.visible) return; m.position.set(SWX, 0.02, 0.95); m.scale.set(0.3 + 0.9 * v, 0.3 + 0.9 * v, 1); m.material.opacity = 0.7 * (1 - v); }); }
}

// ---------- cámara ----------
const WIDE_SEA = [0, 1.4, 9.6];
k.shots([
  // 0-5: el gancho (mar, barco hundiéndose detrás, ella flotando con cara de "otra vez")
  { t: 0, pos: [0.1, 1.0, 5.6], look: [0.1, 1.0, 0] },
  { t: 1.7, pos: [0.0, 1.0, 4.3], look: [0.0, 1.0, 1] },
  { t: 3.0, pos: [1.9, 0.5, 2.2], look: [1.3, 2.4, -4] },
  { t: 4.1, pos: [-1.3, 1.0, 4.3], look: [-0.1, 1.05, 1] },
  // 5-6.9: lo raro es lo que hace después
  { t: c[1], pos: [0.1, 1.2, 4.4], look: [0.1, 1.15, 1] },
  { t: 6.3, pos: [0.1, 0.8, 3.0], look: [0.05, 1.0, 1] },
  // 6.9-8.86: muelle, ella con la valija camino al barco
  { t: T_DOCK1, pos: [DKX - 1.7, 1.5, 7.0], look: [DKX - 1.7, 1.4, 1.9], cut: true },
  { t: 8.0, pos: [DKX - 0.3, 1.4, 4.4], look: [DKX - 0.3, 1.3, 1.9] },
  // 8.86-13.66: el choque desde la cubierta alta
  { t: T_COL, pos: [PLX + 0.9, 2.4, 11.8], look: [PLX + 0.9, 1.3, 0], cut: true },
  { t: T.choca - 0.5, pos: [OLX + 1.6, 1.4, 4.4], look: [OLX + 1.6, 1.0, -2.5] },
  { t: T.guerra, pos: [PLX, 2.0, 7.4], look: [PLX, 1.95, 3.2] },
  { t: T.nadie + 0.1, pos: [PLX + 0.1, 2.1, 6.4], look: [PLX, 2.05, 3.2] },
  // 13.66-18.3: el Titanic
  { t: T_DOCK2, pos: [DKX - 0.9, 1.6, 6.8], look: [DKX - 0.9, 1.6, 1.9], cut: true },
  { t: 15.0, pos: [DKX - 0.1, 1.0, 6.4], look: [DKX - 0.1, 2.2, -1.7] },
  { t: T.insum - 0.4, pos: [DKX - 0.3, 1.4, 4.7], look: [DKX - 0.3, 1.5, 1.9] },
  { t: 17.6, pos: [DKX + 0.5, 4.0, 8.6], look: [DKX + 0.5, 2.0, -1.7] },
  // 18.3-19.98: el Titanic de noche, hundiéndose
  { t: T_NIGHT, pos: [NX + 10.4, 1.6, 9.0], look: [NX + 10.4, 1.5, -7], cut: true },
  { t: 19.2, pos: [NX + 10.3, 0.9, 4.6], look: [NX + 10.3, 1.0, -7] },
  // 19.98-24.25: guía a los pasajeros, bote 16
  { t: c[4], pos: [NX - 3.4, 3.3, 5.8], look: [NX - 3.4, 3.2, 0.5], cut: true },
  { t: 21.4, pos: [NX - 3.0, 3.35, 3.8], look: [NX - 3.0, 3.25, 0.5] },
  { t: T.mandan - 0.2, pos: [NX - 1.0, 3.3, 7.0], look: [NX - 1.0, 3.0, 0] },
  { t: 23.5, pos: [NX - 0.1, 2.5, 5.4], look: [NX - 0.1, 3.1, 0] },
  // 24.25-30.5: el bebé
  { t: c[5], pos: [NX - 0.1, 3.5, 4.6], look: [NX - 0.1, 3.4, 0.2] },
  { t: 25.9, pos: [NX - 0.9, 3.3, 7.2], look: [NX - 0.9, 3.3, 0] },
  { t: T.oficial + 0.2, pos: [NX - 0.6, 3.5, 4.2], look: [NX - 0.6, 3.5, 0.4] },
  { t: T.brazos, pos: [NX + 0.1, 3.5, 3.9], look: [NX + 0.1, 3.4, 0.4] },
  { t: T.segun - 0.1, pos: [NX + 0.1, 3.2, 3.2], look: [NX + 0.1, 3.0, 0.4], glide: true },
  // 30.5-34.46: el rescate
  { t: c[6], pos: [NX + 0.4, 1.6, 6.8], look: [NX + 0.4, 1.5, 0.2], cut: true },
  { t: 31.4, pos: [NX + 0.35, 1.7, 6.2], look: [NX + 0.35, 1.7, 0.2] },
  { t: T.saca - 0.1, pos: [NX + 0.35, 1.7, 5.0], look: [NX + 0.35, 1.7, 0.3] },
  { t: T.gracias - 0.2, pos: [NX + 0.35, 1.5, 4.4], look: [NX + 0.35, 1.4, 0.3] },
  // 34.46-38.34: el barco hospital
  { t: T_DOCK3, pos: [DKX - 1.2, 1.6, 6.8], look: [DKX - 1.2, 1.6, 1.9], cut: true },
  { t: 35.9, pos: [DKX - 0.3, 1.5, 6.0], look: [DKX - 0.3, 1.5, 1.9] },
  { t: T.hospital - 0.5, pos: [DKX + 0.9, 1.0, 4.6], look: [DKX + 0.9, 1.6, -1.7] },
  // 38.34-41.4: la mina
  { t: T_SEA, pos: [0.4, 1.6, 10.8], look: [0.4, 1.4, 0], cut: true },
  { t: 39.5, pos: [1.6, 0.9, 4.2], look: [1.4, 1.2, -3] },
  { t: 40.5, pos: [0.8, 1.4, 6.8], look: [0.8, 1.3, -2.2] },
  // 41.4-47.05: hélices, salto, golpe
  { t: c[9], pos: [-0.5, 1.5, 9.0], look: [-0.5, 1.2, -2.2] },
  { t: 42.9, pos: [-0.6, 1.1, 4.4], look: [-1.2, 0.8, -3.2] },
  { t: T.salta - 0.2, pos: [0.7, 1.3, 6.0], look: [0.7, 1.1, -2.0] },
  { t: T.golpea - 0.2, pos: [1.4, 0.9, 4.2], look: [1.5, 0.8, 0.9] },
  { t: T.quilla - 0.2, pos: [1.5, 0.8, 3.2], look: [1.6, 0.8, 0.9] },
  // 47.05-48.2 rescate, 48.2- muelle
  { t: c[10], pos: [1.9, 1.0, 5.0], look: [1.9, 0.8, -0.3] },
  { t: T.sobrevive + 0.8, pos: [1.6, 1.1, 4.0], look: [1.6, 0.9, -0.3] },
  { t: T.sobrevive + 1.2, pos: [DKX - 1.2, 1.6, 6.8], look: [DKX - 1.2, 1.6, 1.9], cut: true },
  { t: 49.6, pos: [DKX - 0.3, 1.5, 6.0], look: [DKX - 0.3, 1.5, 1.9] },
  { t: 50.5, pos: [DKX + 0.9, 0.6, 5.0], look: [DKX + 1.2, 1.6, -1.7] },
  // 51.41-54.9: ya mayor, en tierra firme
  { t: c[11], pos: [DKX + 0.6, 1.4, 6.0], look: [DKX + 0.2, 1.2, 2.2] },
  { t: 53.0, pos: [DKX + 0.2, 1.5, 5.8], look: [DKX + 0.2, 1.5, 2.2] },
  { t: T.tierra, pos: [DKX + 0.5, 1.4, 5.2], look: [DKX + 0.4, 1.5, 2.2] },
  // 54.9-fin: como al principio
  { t: HOOK2, pos: [0.1, 1.0, 5.6], look: [0.1, 1.0, 0], cut: true },
  { t: 56.3, pos: [0.0, 0.95, 3.1], look: [0.0, 1.05, 1] },
]);

// ---------- carteles ----------
{ const t0 = tag({ text: 'Violet Jessop', big: true, off: BIG, from: -0.6, to: 3.1 }); }
tag({ text: '¡Tercera vez!', big: true, off: BIG, from: T.tercera - 0.3, to: c[1] - 0.05 });
tag({ text: '¿Y después?', big: true, off: BIG, from: T.despues - 0.3, to: c[2] - 0.05 });
tag({ text: 'Olympic, 1911', big: true, off: BIG, from: T_COL + 0.1, to: T.choca + 0.4 });
tag({ text: '¡Choque!', big: true, off: BIG, from: T.choca + 0.5, to: T.guerra + 0.9 });
tag({ text: 'Nadie murió', big: true, off: BIG, from: T.nadie - 0.1, to: c[3] - 0.05 });
tag({ text: 'Titanic, 1912', big: true, off: BIG, from: c[3] + 0.1, to: 16.2 });
tag({ text: '¿Insumergible?', big: true, off: BIG, from: T.insum - 0.1, to: T.cuatro - 0.05 });
tag({ text: '4 días después', big: true, off: BIG, from: T.cuatro, to: c[4] - 0.05 });
tag({ text: 'Camarera', at: () => { vio.head.getWorldPosition(Hd.v); return Hd.v; }, off: [180, -280], from: c[4] + 0.15, to: T.cubierta });
tag({ text: 'Bote n.º 16', big: true, off: BIG, from: T.bote - 0.2, to: c[5] - 0.05 });
tag({ text: '¡Un bebé!', big: true, off: BIG, from: T.bebe - 0.1, to: T.segun - 0.05 });
tag({ text: 'Según sus memorias', big: true, off: BIG, from: T.segun, to: c[6] - 0.05 });
tag({ text: 'Ni un gracias', big: true, off: BIG, from: T.gracias - 0.4, to: c[7] - 0.05 });
tag({ text: '1916', big: true, off: BIG, from: c[7] + 0.1, to: T.vuelve + 1.0 });
tag({ text: 'Barco hospital', big: true, off: BIG, from: T.hospital - 0.1, to: c[8] - 0.05 });
tag({ text: '¡Una mina!', big: true, off: BIG, from: T.mina - 0.1, to: T.empieza9 });
tag({ text: '¡Las hélices!', big: true, off: BIG, from: T.helices - 0.1, to: T.salta + 0.5 });
tag({ text: 'Golpe en la cabeza', big: true, off: BIG, from: T.golpea - 0.1, to: c[10] - 0.05 });
tag({ text: '¡Sobrevive!', big: true, off: BIG, from: T.sobrevive - 0.1, to: T.sobrevive + 1.2 });
tag({ text: 'Hasta 1950', big: true, off: BIG, from: T.sigue + 1.0, to: c[11] - 0.05 });
tag({ text: '1971 · 83 años', big: true, off: BIG, from: c[11] + 0.2, to: T.tierra - 0.05 });
tag({ text: 'Tierra firme', big: true, off: BIG, from: T.tierra - 0.1, to: T.barcos - 0.1 });
tag({ text: 'Ella, no', big: true, off: BIG, from: T.ella - 0.15, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(T.hunde, 'puff', 0.5);
sfx(OLY_HIT, 'thud', 0.9); sfx(OLY_HIT + 0.05, 'clang', 0.6);
sfx(T.cuatro + 0.6, 'hiss', 0.5);
sfx(T.bebe, 'pop', 0.7);
sfx(T.mina + 0.1, 'boom', 0.7); sfx(T.mina + 0.1, 'puff', 0.6);
sfx(IMP - 0.05, 'riser_to', 1); sfx(IMP, 'boom', 0.5);
sfx(T.helices, 'drill', 0.45);
sfx(jumpT + 0.7, 'splash', 0.8); sfx(T.golpea + 0.1, 'thud', 0.8);
sfx(T.sobrevive + 0.5, 'pop', 0.6); sfx(T.ella, 'thud', 0.5);

// ---------- cuadro ----------
k.follow(t => { vio.head.getWorldPosition(tmp); return tmp; });
k.run(t => {
  poseCast(t);
  placeNight(t); placeDay(t);
  if (hole) hole.visible = hole.visible && t < T_DOCK2;
  // la tripulación de arriba y todos los puffs
  puffSmoke(oly, t, oly.root.visible ? 1 : 0);
  for (const s of Object.values(dockShips)) if (!s.root.visible) s.smoke.forEach(m => { m.visible = false; });
  if (!brit.root.visible) brit.smoke.forEach(m => { m.visible = false; });
  if (!titN.root.visible) titN.smoke.forEach(m => { m.visible = false; });
  if (!carp.root.visible) carp.smoke.forEach(m => { m.visible = false; });
  walker1.root.visible = (t >= T_DOCK1 && t < T_COL) || (t >= T_DOCK2 && t < T_NIGHT) || (t >= T_DOCK3 && t < T_SEA) || (t >= T_SEAEND && t < HOOK2);
  wt.offset.x = t * 0.03; if (window.nt) window.nt.offset.x = t * 0.03;
});
