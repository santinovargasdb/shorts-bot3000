// Episodio: Victor Lustig vende la Torre Eiffel (París, 1925). Cinco decorados puestos lado a lado en x:
// PARÍS (0: la torre con el cartel de VENDIDA, la comisaría a la derecha), CAFÉ (40: el diario), OFICINA (80: el
// papel falso), HOTEL (120: los chatarreros, la maqueta, las vigas) y TREN (160). Tiempos de out/lustig/timing.json.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, painting, windowPic, lamp, hills } from '/lib/decor.js';

const k = await setup('lustig');
const { scene, c, at, END, sfx, tag, BIG, plane, stroke, poly, sign, glyph, glyphAt, wheel } = k;
const CX = 40, OX = 80, HX = 120, TX = 160, SX = 7.0;        // dónde está cada decorado (y la comisaría)

// ---------- tiempos (palabras) ----------
const cobraT = at('cobra', 0), vendT = at('vende', 0), eiffT = at('eiffel', 0), suyaT = at('suya', 0);
const estafaT = at('estafa', c[1]), engT = at('engan', c[1]);
const diarioT = at('diario', c[2]), segunT = at('segun', c[2]), caroT = at('carisimo', c[2]);
const falsT = at('falsifica', c[3]), pasarT = at('pasar', c[3]), funcT = at('funcionario', c[3]), citaT = at('cita', c[3]), hotelT = at('hotel', c[3]);
const secretT = at('secreto', c[4]), desT = at('desarmar', c[4]), tonT = at('siete', c[4]), hierroT = at('hierro', c[4]);
const rar5T = at('raro', c[5]), eligeT = at('elige', c[5]), poiT = at('andre', c[5]), insT = at('inseguro', c[5]), negT = at('negocios', c[5]);
const quejaT = at('queja', c[6]), pocoT = at('poco', c[6]), entT = at('entiende', c[6]), payT = at('paga', c[6]);
const huyeT = at('huye', c[7]), austT = at('austria', c[7]);
const yT = at('y', c[8]), verT = at('verguenza', c[8]), nuncaT = at('nunca', c[8]), denT = at('denuncia', c[8]);
const vuelveT = at('vuelve', c[9]), parisT = at('paris', c[9]), segun2T = at('segun', c[9]), intentaT = at('intenta', c[9]), otraT = at('otra', c[9]);
const avisaT = at('avisa', c[10]), poliT = at('policia', c[10]), huye2T = at('huye', c[10]), usaT = at('estados', c[10]);
const sigueT = at('sigue', c[11]), nuncaFT = at('nunca', c[11]), suyaFT = at('suya', c[11]);
const T_HOTEL = 19.0;                                     // corte al hotel (cuando dice "hotel de lujo" ya está ahí)
const T_TRAIN = c[7], T_POL = c[8], T_BACK = c[9];

// ---------- helpers ----------
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const vl = (a, b, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u), lerp(a.z, b.z, u));
const hide = (...ts) => ts.forEach(t => { t.root.visible = false; });
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const Pz = (toon, o, t, kk) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, 0.4 + kk * 0.7), ...o }, t, kk)); };

// =====================================================================================
// La torre (con detalle: enrejado, plataformas, bandera) en cualquier lugar y tamaño
// =====================================================================================
const TW = [[0, 1.3], [0.6, 0.98], [1.25, 0.72], [1.85, 0.52], [2.45, 0.38], [3.1, 0.26], [3.8, 0.17], [4.5, 0.1], [4.95, 0.06]];
const widthAt = y => { for (let i = 1; i < TW.length; i++) if (y <= TW[i][0]) return lerp(TW[i - 1][1], TW[i][1], (y - TW[i - 1][0]) / (TW[i][0] - TW[i - 1][0])); return 0.03; };
const ARCH = [[0, 0.84], [0.3, 0.8], [0.55, 0.68], [0.76, 0.48], [0.9, 0.24], [0.96, 0]];
const innerAt = y => { if (y >= 0.96) return 0; for (let i = 1; i < ARCH.length; i++) if (y <= ARCH[i][0]) return lerp(ARCH[i - 1][1], ARCH[i][1], (y - ARCH[i - 1][0]) / (ARCH[i][0] - ARCH[i - 1][0])); return 0; };
const IRON = 0x9a7f66, IRON_DARK = 0x6a5646;
function lattice(g, y0, a, b, xl, xr, cols) {
  const L = y => [xl(y0 + y), y], R = y => [xr(y0 + y), y], mix = (p, q, kk) => [lerp(p[0], q[0], kk), p[1]];
  stroke(g, [L(a), R(a)], 0.03, false, 0.012);
  for (let cc = 0; cc < cols; cc++) {
    const a0 = mix(L(a), R(a), cc / cols), a1 = mix(L(a), R(a), (cc + 1) / cols), b0 = mix(L(b), R(b), cc / cols), b1 = mix(L(b), R(b), (cc + 1) / cols);
    stroke(g, [a0, b1], 0.02, false, 0.012); stroke(g, [a1, b0], 0.02, false, 0.012);
    if (cc) stroke(g, [a0, b0], 0.02, false, 0.012);
  }
}
function makeTower(x, z, s) {
  const root = new THREE.Group(); root.position.set(x, 0, z); root.scale.setScalar(s); scene.add(root);
  function part(y0, y1, { arch = false, deck = 0, rows = 4 } = {}) {
    const n = 10, ys = Array.from({ length: n + 1 }, (_, i) => lerp(y0, y1, i / n));
    let pts = [...ys.map(y => [-widthAt(y), y - y0]), ...ys.slice().reverse().map(y => [widthAt(y), y - y0])];
    if (arch) pts = [...pts, ...ARCH.map(([y, xx]) => [xx, y]), ...ARCH.slice(0, -1).reverse().map(([y, xx]) => [-xx, y])];
    const g = poly(root, pts, IRON, 0.06); g.position.y = y0; g.userData.y0 = y0;
    for (let kk = 0; kk < rows; kk++) {
      const a = (y1 - y0) * kk / rows + 0.02, b = (y1 - y0) * (kk + 1) / rows - 0.02, w = widthAt(y0 + a);
      if (arch && innerAt(a) > 0.05) { lattice(g, y0, a, b, y => -widthAt(y), y => -Math.max(innerAt(y), 0.02), 1); lattice(g, y0, a, b, y => Math.max(innerAt(y), 0.02), y => widthAt(y), 1); }
      else lattice(g, y0, a, b, y => -widthAt(y), y => widthAt(y), w > 0.45 ? 3 : w > 0.2 ? 2 : 1);
    }
    if (arch) stroke(g, [...ARCH.map(([y, xx]) => [xx * 0.93, y * 0.93]), ...ARCH.slice(0, -1).reverse().map(([y, xx]) => [-xx * 0.93, y * 0.93])].map(([xx, y]) => [xx, y + 0.07]), 0.03, false, 0.012);
    if (deck) {
      const w = widthAt(y0) + deck, d = poly(g, [[-w, -0.06], [-w, 0.09], [w, 0.09], [w, -0.06]], IRON_DARK, 0.045); d.position.z = 0.015;
      for (let xx = -w + 0.08; xx < w - 0.02; xx += 0.12) stroke(g, [[xx, 0.09], [xx, 0.2]], 0.018, false, 0.02);
      stroke(g, [[-w, 0.2], [w, 0.2]], 0.022, false, 0.02);
    }
    return g;
  }
  const parts = [part(0, 1.25, { arch: true, rows: 5 }), part(1.25, 2.45, { deck: 0.14, rows: 4 }), part(2.45, 4.95, { deck: 0.1, rows: 9 })];
  { const top = parts[2], y = 4.95 - 2.45;
    const cab = poly(top, [[-0.1, y], [-0.1, y + 0.16], [0.1, y + 0.16], [0.1, y]], IRON_DARK, 0.04); cab.position.z = 0.015;
    stroke(top, [[0, y + 0.16], [0, y + 0.62]], 0.03, false, 0.02);
    [0x3b5fc4, 0xffffff, 0xd63c3c].forEach((col, i) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.15), basic(col)); f.position.set(0.055 + i * 0.08, y + 0.53, 0.02); top.add(f); });
    stroke(top, [[0.015, y + 0.455], [0.255, y + 0.455], [0.255, y + 0.605], [0.015, y + 0.605]], 0.018, true, 0.025); }
  const rust = [[-0.5, 0.9], [0.45, 1.6], [-0.2, 2.1], [0.12, 2.9], [0.95, 0.45], [-0.06, 3.7], [0.3, 1.1]].map(([xx, y]) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.13, 14), basic(0xd9682b)); m.position.set(xx, y, 0.03); m.visible = false; root.add(m); return m; });
  return { root, parts, rust };
}

// =====================================================================================
// PARÍS (x = 0): la torre, el cartel de VENDIDA / SE VENDE, la comisaría
// =====================================================================================
surface(scene, tex.cobble({}, 15, 10), 44, 30, 0, 0, 0, true);
hills(scene, 1, -13, [[-4, 4.5, 0xa9d3a2], [3, 5.2, 0x97c88f], [9, 4.8, 0xa9d3a2]]);
k.cloud(-2.6, 6.0, -11, 1.1); k.cloud(3.2, 7.2, -11, 0.9); k.cloud(0.3, 8.4, -11, 0.7); k.cloud(-5.5, 7.6, -11, 1); k.cloud(8, 7, -11, 1);
facade(scene, -6.4, -4.6, 3.3, -7, { seed: 1 }); facade(scene, -4.6, -2.8, 2.7, -7, { wall: '#e9c3a8', shutter: '#3f6ea8', seed: 2 });
facade(scene, -2.8, -0.8, 3.6, -7, { wall: '#f3e2bd', shutter: '#a8504a', awning: '#3f8f6b', seed: 3 });
facade(scene, 3.0, 4.9, 3.1, -7, { wall: '#e3cfe6', shutter: '#4f8f6b', awning: '#3f6ea8', seed: 4 }); facade(scene, 4.9, 6.8, 2.6, -7, { seed: 5 });
facade(scene, 6.8, 8.8, 3.3, -7, { wall: '#e9c3a8', shutter: '#4f8f6b', seed: 6 }); facade(scene, 8.8, 10.8, 2.9, -7, { wall: '#f3e2bd', shutter: '#3f6ea8', awning: '#c8443a', seed: 7 });
k.tree(-3.1, -3.4); k.tree(3.5, -3.6, { h: 2.6, leaf: 0x6dbb58 }); k.tree(10.2, -3.0, { h: 2.4 }); lamp(scene, -2.15, -1.0); lamp(scene, 2.7, -1.6); lamp(scene, 4.6, -1.2);
k.birds([[0, 5.6, 0], [0, 6.3, 5], [0, 5.1, 10]]);
{ const sh = new THREE.Mesh(new THREE.CircleGeometry(1.7, 30), new THREE.MeshBasicMaterial({ color: 0x3a2a4a, transparent: true, opacity: 0.22 })); sh.rotation.x = -PI / 2; sh.scale.y = 0.35; sh.position.set(0, 0.01, -4.9); scene.add(sh); }
const eiffel = makeTower(0, -5, 1);
const vendida = sign('VENDIDA', 1.5, 0.5, { bg: '#d63c3c', fg: '#ffffff' }); scene.add(vendida);
const seVende = sign('SE VENDE', 1.5, 0.5, { bg: '#ffd23a' }); scene.add(seVende);
// la comisaría
{ block(scene, 0xcfc3a8, SX - 1.6, SX + 1.6, 0, 3.0, -2.2, -2.9, 0.03); block(scene, 0x5d6772, SX - 1.75, SX + 1.75, 3.0, 3.2, -2.1, -3.0, 0.02);
  block(scene, 0x6a4a2a, SX - 0.45, SX + 0.45, 0.0, 1.7, -2.15, -2.2, 0.016); block(scene, 0x4a3222, SX - 0.4, SX + 0.4, 0.0, 0.1, -1.9, -2.16, 0.012);
  block(scene, 0xe9e4d6, SX - 0.6, SX + 0.6, 0, 0.18, -1.7, -2.2, 0.014);
  for (const dx of [-1.15, 1.15]) windowPic(scene, 0.75, 1.0, SX + dx, 1.45, -2.19);
  const ps = sign('POLICE', 1.35, 0.42, { bg: '#2f4a8a', fg: '#ffffff' }); ps.position.set(SX, 2.35, -2.17); scene.add(ps);
  const lamp1 = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), basic(0x6fb0ff)), 0.014); lamp1.position.set(SX - 0.95, 2.35, -2.0); scene.add(lamp1);
  const lamp2 = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), basic(0x6fb0ff)), 0.014); lamp2.position.set(SX + 0.95, 2.35, -2.0); scene.add(lamp2); }

// =====================================================================================
// CAFÉ (x = 40): el diario, con la torre al fondo
// =====================================================================================
surface(scene, tex.cobble({ base: '#d2c8ae' }, 15, 10), 44, 30, CX, 0, 0, true);
hills(scene, CX + 1, -13, [[-4, 4.5, 0xa9d3a2], [3, 5.2, 0x97c88f]]);
k.cloud(CX - 2.6, 6.0, -11, 1.1); k.cloud(CX + 3.2, 7.2, -11, 0.9); k.cloud(CX + 0.3, 8.6, -11, 0.7);
facade(scene, CX - 5.6, CX - 3.5, 3.2, -6.6, { wall: '#e3cfe6', shutter: '#a8504a', awning: '#3f6ea8', seed: 11 }); facade(scene, CX - 3.5, CX - 1.4, 3.0, -6.6, { wall: '#f3e2bd', shutter: '#3f6ea8', awning: '#c8443a', seed: 12 });
facade(scene, CX + 3.6, CX + 5.7, 3.3, -6.6, { wall: '#e9c3a8', shutter: '#4f8f6b', seed: 13 }); facade(scene, CX + 5.7, CX + 7.6, 2.8, -6.6, { seed: 14 });
const towerC = makeTower(CX + 1.7, -9, 0.9);
k.tree(CX - 1.2, -3.2, { h: 2.4 }); k.tree(CX + 3.0, -3.6, { h: 2.7, leaf: 0x6dbb58 }); lamp(scene, CX - 2.2, -1.4); lamp(scene, CX + 2.7, -1.5);
{ const tb = new THREE.Group(); tb.position.set(CX + 0.55, 0, 0.55); scene.add(tb);
  const top = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24), flat(0xd9a441)), 0.018); top.position.y = 0.77; tb.add(top);
  const leg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 10), flat(0x2b2f3a)), 0.014); leg.position.y = 0.38; tb.add(leg);
  const foot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.04, 20), flat(0x2b2f3a)), 0.014); foot.position.y = 0.02; tb.add(foot);
  const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.09, 14), flat(0xffffff)), 0.01); cup.position.set(0.15, 0.84, 0.05); tb.add(cup); }
const news = sign('TORRE DETERIORADA', 0.78, 0.46, { bg: '#f3ecd6' }); scene.add(news);
const bulb = glyph('!', '#ffd23a', 0.55);
const coinsC = [0, 1, 2, 3].map(() => glyph('$', '#59c36a', 0.4));

// =====================================================================================
// OFICINA (x = 80): papel oficial falso
// =====================================================================================
surface(scene, tex.stripes({ a: '#e8dcc0', b: '#dccaa0', dot: '#c9b07a', n: 6 }, 20, 5.5), 44, 12, OX, 6, -1.6);
surface(scene, tex.planks({ base: '#8f5c33', line: '#5f3b1f' }, 40, 1), 44, 1.05, OX, 0.525, -1.59); plane(scene, INK, 44, 0.07, OX, 1.07, -1.58);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527', seed: 5 }, 10, 7), 44, 30, OX, 0.001, 0, true);
{ const rug = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40), new THREE.MeshLambertMaterial({ color: 0x9a2f3f })); rug.rotation.x = -PI / 2; rug.scale.y = 0.45; rug.position.set(OX, 0.004, 0.9); rug.receiveShadow = true; scene.add(rug); }
windowPic(scene, 1.0, 1.4, OX - 1.55, 2.6, -1.57, { sky: '#9fd0ea' });
picture(scene, 0.7, 1.0, OX - 1.55, 2.6, -1.56, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#6a5646'; g.lineWidth = 7; g.beginPath(); g.moveTo(W * 0.25, H); g.lineTo(W * 0.46, H * 0.42); g.lineTo(W * 0.5, H * 0.1); g.lineTo(W * 0.54, H * 0.42); g.lineTo(W * 0.75, H); g.stroke(); g.beginPath(); g.moveTo(W * 0.36, H * 0.7); g.lineTo(W * 0.64, H * 0.7); g.stroke(); });
painting(scene, 0.8, 0.6, OX + 1.5, 2.5, -1.57, 1); painting(scene, 0.55, 0.7, OX + 2.4, 2.45, -1.57, 2);
const rep = sign('RÉPUBLIQUE FRANÇAISE', 1.5, 0.28, { bg: '#2f4a8a', fg: '#ffffff' }); rep.position.set(OX + 0.2, 3.35, -1.55); scene.add(rep);
block(scene, 0x7a4b2a, OX - 1.0, OX + 1.0, 0, 0.74, 0.42, -0.26, 0.022); block(scene, 0x9a6638, OX - 1.08, OX + 1.08, 0.74, 0.82, 0.5, -0.32, 0.02);
const DESK = V(OX + 0.45, 0.84, 0.15);
const letter = sign('MINISTÈRE', 0.44, 0.34); letter.position.copy(DESK); letter.rotation.x = -0.9; scene.add(letter);
const seal = new THREE.Mesh(new THREE.CircleGeometry(0.06, 18), basic(0xd63c3c)); seal.position.set(0.1, -0.07, 0.01); letter.add(seal);
const stamper = new THREE.Group(); scene.add(stamper);
block(stamper, 0xd63c3c, -0.06, 0.06, 0, 0.08, 0.06, -0.06, 0.012); block(stamper, 0x23262d, -0.03, 0.03, 0.08, 0.24, 0.03, -0.03, 0.012);
const letters2 = [0, 1, 2].map(() => sign('MINISTÈRE', 0.3, 0.22)); letters2.forEach((m, i) => { m.position.set(OX + 0.55 + i * 0.05, 0.855 + i * 0.012, 0.1); m.rotation.x = -PI / 2; m.rotation.z = 0.3 * i; scene.add(m); });

// =====================================================================================
// HOTEL (x = 120): los chatarreros, la maqueta, las vigas
// =====================================================================================
surface(scene, tex.stripes({}, 20, 5.5), 44, 12, HX, 6, -2.2);
surface(scene, tex.planks({ base: '#8f5c33', line: '#5f3b1f' }, 40, 1), 44, 1.05, HX, 0.525, -2.19); plane(scene, INK, 44, 0.07, HX, 1.07, -2.18); plane(scene, INK, 44, 0.05, HX, 0.03, -2.17);
surface(scene, tex.planks({ base: '#c08a54', line: '#8f5f33', seed: 9 }, 10, 7), 44, 30, HX, 0.001, 0, true);
for (const [r, col] of [[2.4, 0xd9a441], [2.25, 0x9a2f3f], [1.6, 0xb5404f]]) { const rug = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshLambertMaterial({ color: col })); rug.rotation.x = -PI / 2; rug.scale.y = 0.5; rug.position.set(HX + 0.5, 0.004 + (2.5 - r) * 0.002, 0.1); rug.receiveShadow = true; scene.add(rug); }
const hotelSign = sign('HÔTEL DE CRILLON', 2.3, 0.5, { bg: '#7a2f3e', fg: '#ffd23a' }); hotelSign.position.set(HX + 0.4, 3.75, -2.15); scene.add(hotelSign);
windowPic(scene, 0.95, 1.3, HX - 0.15, 2.7, -2.16); windowPic(scene, 0.95, 1.3, HX + 2.9, 2.7, -2.16); windowPic(scene, 0.95, 1.3, HX - 2.4, 2.7, -2.16);
painting(scene, 0.8, 0.6, HX + 1.35, 2.5, -2.16, 1); painting(scene, 0.6, 0.75, HX - 1.3, 2.5, -2.16, 2);
for (const x of [0.6, -1.05, 2.1]) {
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ color: 0xffe9a3, transparent: true, opacity: 0.35 })); glow.position.set(HX + x, 2.55, -2.17); scene.add(glow);
  const sc = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 10, 1, true), flat(0xfff3c4, { side: THREE.DoubleSide })), 0.014); sc.position.set(HX + x, 2.55, -2.08); scene.add(sc);
}
{ const pot = new THREE.Group(); pot.position.set(HX + 3.4, 0, -1.3); scene.add(pot); block(pot, 0xb5654a, -0.18, 0.18, 0, 0.36, 0.18, -0.18, 0.016);
  for (const [dx, dy, r] of [[0, 0.75, 0.3], [-0.2, 0.55, 0.22], [0.2, 0.58, 0.22]]) { const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(0x4f9a5a)), 0.02); lf.position.set(dx, dy, 0); pot.add(lf); } }
// mesita con la maqueta de la torre
{ const tb = new THREE.Group(); tb.position.set(HX - 0.35, 0, 0.55); scene.add(tb);
  const top = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 24), flat(0x7a4b2a)), 0.016); top.position.y = 0.76; tb.add(top);
  const leg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 10), flat(0x2b2f3a)), 0.014); leg.position.y = 0.38; tb.add(leg);
  const foot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.04, 20), flat(0x2b2f3a)), 0.014); foot.position.y = 0.02; tb.add(foot); }
const model = makeTower(HX - 0.35, 0.55, 0.19); model.root.position.y = 0.79;
// vigas de hierro que caen
const beams = [[0, 0, 0], [0.18, 0, 0.5], [0.36, 0, -0.5], [0.09, 1, 0.2], [0.27, 1, -0.2], [0.18, 2, 0]].map(([dx, row, dz], i) => {
  const g = new THREE.Group(); scene.add(g);
  block(g, i % 2 ? 0x9a7f66 : 0x8a6f58, -0.85, 0.85, 0, 0.17, 0.08, -0.08, 0.014); block(g, i % 2 ? 0x6a5646 : 0x5a4636, -0.85, 0.85, 0.17, 0.2, 0.18, -0.18, 0.01);
  g.userData = { x: HX + 3.0 + dx * 0.4, y: 0.2 * row * 1.0, z: 0.1 + dz * 0.5, i }; return g; });
const arrow = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 4), flat(0xffd23a)), 0.02); arrow.rotation.x = PI; scene.add(arrow);
const qMark = glyph('?', '#ffd23a', 0.36), bang = glyph('!', '#ffd23a', 0.38), bang2 = glyph('!', '#ff5a4a', 0.4);
const cash = [0, 1, 2, 3, 4, 5].map(() => glyph('$', '#59c36a', 0.3));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const speed = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });
// valija con la plata
const bag = new THREE.Group(); scene.add(bag);
block(bag, 0x9a6638, -0.19, 0.19, -0.3, -0.04, 0.06, -0.06, 0.016); block(bag, 0x23262d, -0.06, 0.06, -0.04, 0, 0.02, -0.02, 0.01);
{ const m = glyph('$', '#ffd23a', 0.2); m.visible = true; m.material.depthTest = true; m.position.set(0, -0.17, 0.07); m.renderOrder = 0; bag.add(m); }

// =====================================================================================
// TREN (x = 160)
// =====================================================================================
surface(scene, tex.grass({}, 14, 10), 44, 30, TX, 0.001, 0, true);
hills(scene, TX, -9, [[-3.5, 3.4, 0x9ad17a], [1.5, 4.4, 0x86c56c], [5.5, 2.8, 0x9ad17a]]);
k.cloud(TX - 2.5, 5.6, -10, 1); k.cloud(TX + 2.6, 6.8, -10, 0.8); k.cloud(TX + 6, 5.2, -10, 0.9);
for (const [x, z, o] of [[-2.7, -2.6, { pine: true, leaf: 0x3f8f5a }], [2.0, -3.2, { pine: true, leaf: 0x4a9a62 }], [3.3, -1.9, { pine: true, leaf: 0x3f8f5a }], [-4.2, -3.8, { pine: true, leaf: 0x4a9a62 }], [-0.6, -4.4, { pine: true, leaf: 0x3f8f5a }]]) k.tree(TX + x, z, o);
{ const bed = surface(scene, tex.cobble({ base: '#b3a995', line: '#8f8674', rows: 5, cols: 9 }, 30, 1), 44, 1.0, TX, 0.004, 0.4, true); bed.material.color.set(0xdddddd); }
plane(scene, INK, 44, 0.08, TX, 0.12, 0.4);
for (let i = -12; i < 12; i++) plane(scene, 0x7a4b2a, 0.12, 0.3, TX + i * 0.7, 0.06, 0.4);
for (const x of [-3.2, 0.9, 4.6]) { block(scene, 0x7a4b2a, TX + x - 0.05, TX + x + 0.05, 0, 2.6, -0.85, -0.95, 0.014); block(scene, 0x7a4b2a, TX + x - 0.4, TX + x + 0.4, 2.3, 2.38, -0.86, -0.94, 0.012); }
const train = new THREE.Group(); train.position.z = 0.1; scene.add(train);
block(train, 0xc8443a, 0.2, 1.7, 0.3, 1.1, 0.3, -0.3); block(train, 0xc8443a, 0.2, 0.85, 1.1, 1.65, 0.3, -0.3); block(train, 0x23262d, 1.25, 1.45, 1.1, 1.55, 0.1, -0.1);
plane(train, 0xcfeaf7, 0.34, 0.3, 0.52, 1.36, 0.312);
block(train, 0x3f8f6b, -1.9, 0.05, 0.3, 1.1, 0.3, -0.3); block(train, 0x23262d, 0.05, 0.2, 0.5, 0.6, 0.05, -0.05, 0.01);
plane(train, 0xffd23a, 1.5, 0.07, 0.95, 0.72, 0.312); plane(train, 0xffd23a, 1.95, 0.07, -0.925, 0.72, 0.312);
for (const x of [-1.45, -0.925, -0.4]) { plane(train, INK, 0.36, 0.3, x, 0.9, 0.311); plane(train, 0xcfeaf7, 0.3, 0.24, x, 0.9, 0.313); }
block(train, 0x23262d, 0.12, 0.93, 1.65, 1.73, 0.36, -0.36, 0.014); block(train, 0x23262d, 1.7, 1.86, 0.3, 0.52, 0.28, -0.28, 0.014);
const trainWheels = [-1.5, -0.4, 0.5, 1.35].map(x => wheel(train, x, 0.3, 0.32, 0.19));
const smoke = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(m); return m; });
const trainX = t => TX - 1.2 + 2.6 * lin(t, T_TRAIN, c[8]) ** 1.5;

// ---------- polvo ----------
const puff1 = k.puffs(4), puff2 = k.puffs(4), puff3 = k.puffs(4);

// ---------- personajes ----------
const lustig = makeToon({ shirt: 0x2f6b4f, hair: 0x2b2118, hat: { type: 'fedora', color: 0x3a3f4d, band: 0x8f2433 }, mustache: true, detail: ['collar', 'tie', 'buttons'] }); scene.add(lustig.root);
const poisson = makeToon({ shirt: 0x3b82c4, hair: 0xe0b050, hat: { type: 'bowler', color: 0x4a3222, band: 0x15171c }, detail: ['apron', 'collar'], trim: 0xf4f1e8 }); scene.add(poisson.root);
const others = [
  makeToon({ shirt: 0x8a6bbf, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x2b2f3a, band: 0x15171c }, detail: ['buttons'] }),
  makeToon({ shirt: 0xe0a030, hair: 0x23262d, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['apron'], trim: 0x9aa0a8 }),
  makeToon({ shirt: 0xc8553d, hair: 0x9aa0a8, mustache: true, detail: ['buttons', 'belt'] }),
];
others.forEach(d => scene.add(d.root));
const police = makeToon({ shirt: 0x2f4a8a, hair: 0x1b2440, hat: { type: 'kepi', color: 0x1b2440 }, detail: ['buttons', 'badge', 'belt'] }); scene.add(police.root);
// gente de fondo
k.walker({ toon: { shirt: 0xb5654a, hair: 0x23262d, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['buttons'] }, cx: 0, z: -3.7, speed: 0.95, off: 16, dir: 1, span: 22 });
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0xc98a3a, detail: ['collar'] }, cx: 0, z: -4.1, speed: 0.8, off: 17, dir: -1, span: 20 });
k.walker({ toon: { shirt: 0xd9b23a, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['belt'] }, cx: 0, z: -3.4, speed: 1.1, off: 16, dir: 1, span: 24 });
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0xc98a3a, detail: ['collar'] }, cx: CX, z: -3.8, speed: 0.8, off: 3, dir: -1 });
k.walker({ toon: { shirt: 0xb5654a, hair: 0x23262d, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['buttons'] }, cx: CX, z: -4.4, speed: 0.9, off: 9, dir: 1 });
k.walker({ toon: { shirt: 0x23262d, hair: 0x23262d, detail: ['apron', 'collar'], trim: 0xffffff }, cx: HX, z: -1.3, speed: 0.75, off: 4, dir: -1 });

const Hd = { l: V(0, 0, 0), p: V(0, 0, 0), d0: V(0, 0, 0), d1: V(0, 0, 0), cop: V(0, 0, 0) };
const DX = [HX + 0.0, HX + 0.65, HX + 1.3, HX + 1.95];        // dónde se para cada chatarrero (el 2 es Poisson)
const LH = HX - 0.85;                                          // Lustig en el hotel
const M = V(0, 1.0, 0.42);                                    // dónde se dan la mano al arrancar
const PX0 = 0.52, LX0 = -0.52;

// ---------- Lustig ----------
function poseLustig(t) {
  let p;
  if (t < c[1]) {                                                                  // 0-5.7 París: apretón, cobra, vende, "no era suya"
    const hs = 1 - prog(t, 1.75, 2.15), recv = win(t, cobraT - 0.05, c[1] + 2, 0.3), pointT = win(t, vendT - 0.15, vendT + 1.0, 0.2), shrug = win(t, suyaT - 0.4, c[1] + 1, 0.25);
    p = { x: LX0, face: 0.5, squash: breathe(t), y: hop(t, vendT - 0.1, 0.12), look: V(LX0, 1.45, 9),
      handR: shrug > 0.05 ? V(LX0 + 0.5, 1.12, 0.38) : pointT > 0.05 ? V(1.1, 2.1, 0.3) : tmp.set(M.x, M.y + 0.05 * Math.sin(t * 10), M.z), wR: Math.max(hs, pointT, shrug),
      handL: V(LX0 - 0.42, 0.82 + 0.05 * Math.sin(t * 3), 0.36), wL: recv, ...moodAt(t, [[0, 'happy'], [suyaT - 0.2, 'sly']]) };
  } else if (t < 5.9) {
    p = { x: LX0, face: 0.5, squash: breathe(t), look: V(LX0, 1.45, 9), handR: V(LX0 + 0.5, 1.12, 0.38), wR: 1, handL: V(LX0 - 0.42, 0.82, 0.36), wL: 1, mood: 'sly' };
  } else if (t < c[2]) {                                                           // se va caminando a la izquierda, con la valija
    p = { ...go(t, 5.9, 8.2, LX0, -5.2, 0.5), handL: V(go(t, 5.9, 8.2, LX0, -5.2, 0.5).x - 0.3, 0.8, 0.2), wL: 1, mood: 'sly' };
  } else if (t < c[3]) {                                                           // CAFÉ: lee el diario
    const x = CX - 0.15, aha = win(t, caroT + 0.6, c[3], 0.2);
    p = { x, z: 0.05, face: 0.25, squash: breathe(t), look: aha > 0.05 ? V(x, 1.5, 9) : V(x, 1.1, 2.4), handL: V(x - 0.3, 1.1, 0.5), handR: V(x + 0.3, 1.1, 0.5), wL: 1, wR: 1,
      ...moodAt(t, [[0, 'neutral'], [segunT, 'surprised'], [caroT + 0.2, 'sly']]) };
    news.position.set(x, 0.9, 0.58); news.rotation.set(-0.18, 0, 0.03 * Math.sin(t * 3)); news.scale.setScalar(1 + 0.12 * prog(t, diarioT, caroT));
  } else if (t < T_HOTEL) {                                                        // OFICINA: sella el papel
    const x = OX, s1 = falsT + 0.3, s2 = falsT + 0.95, down = Math.max(win(t, s1 - 0.1, s1 + 0.14, 0.09), win(t, s2 - 0.1, s2 + 0.14, 0.09));
    const stamping = win(t, c[3] + 0.05, pasarT - 0.2, 0.2), proud = win(t, pasarT, T_HOTEL, 0.25);
    stamper.position.set(DESK.x + 0.18, DESK.y - 0.06 + 0.22 * (1 - down), DESK.z + 0.02); stamper.visible = stamping > 0.05;
    seal.visible = t > s1; tmp.copy(stamper.position); tmp.y += 0.24;
    p = { x, z: -0.3, face: 0.15, squash: breathe(t), y: hop(t, pasarT, 0.12), lean: -0.1 * proud, look: stamping > 0.3 ? V(DESK.x, 0.9, 2.4) : V(x, 1.5, 9),
      handR: stamping > 0.05 ? tmp : V(x + 0.3, 1.1, -0.1), wR: Math.max(stamping, proud), handL: V(x - 0.3, 1.1, -0.1), wL: proud,
      ...moodAt(t, [[0, 'sly'], [pasarT - 0.1, 'happy'], [citaT, 'sly']]) };
  } else if (t < c[6]) {                                                           // HOTEL con los chatarreros
    const x = LH, whisper = win(t, c[4] + 0.1, secretT + 1.2, 0.25), point = win(t, desT - 0.2, desT + 1.2, 0.25), sweep = win(t, tonT - 0.3, tonT + 1.4, 0.25);
    p = { x, z: 0.05, face: 0.65, squash: breathe(t), lean: 0.12 * whisper, y: hop(t, desT, 0.1),
      look: t < c[4] ? V(HX + 0.6, 1.4, 3) : point > 0.1 ? V(HX - 0.35, 1.1, 1) : t < c[5] ? V(HX + 1.0, 1.4, 3) : V(DX[2], 1.4, 2.6),
      handR: whisper > 0.05 ? V(x + 0.12, 1.2, 0.3) : point > 0.05 ? V(HX - 0.55, 1.15, 0.5) : sweep > 0.05 ? V(x + 1.0, 1.3, 0.25) : talk(t, x, 0.05, 1, 1), wR: Math.max(whisper, point, sweep, 0.85),
      handL: talk(t, x, 0.05, -1), wL: 0.85, ...moodAt(t, [[0, 'happy'], [c[4], 'sly'], [rar5T, 'happy']]) };
  } else if (t < c[7]) {                                                           // se acerca a Poisson, se queja, cobra
    const walk = lin(t, c[6] + 0.1, c[6] + 1.2), x = lerp(LH, HX + 0.55, walk), cry = win(t, quejaT - 0.1, entT, 0.25), got = prog(t, payT + 0.15, payT + 0.5);
    if (walk < 1) p = { ...go(t, c[6] + 0.1, c[6] + 1.2, LH, HX + 0.55, 0.5), z: 0.15 };
    else p = { x, z: 0.15, face: 0.8, squash: breathe(t), look: V(DX[2], 1.4, 2.6), tilt: -0.12 * cry,
      handL: cry > 0.05 ? V(x - 0.4, 0.82, 0.25) : V(x - 0.3, 1.0, 0.2), wL: cry > 0.05 ? cry : 0, handR: cry > 0.05 ? V(x + 0.4, 0.82, 0.25) : V(x + 0.55, lerp(1.0, 0.8, got), 0.35), wR: Math.max(cry, win(t, entT + 0.2, payT + 0.9, 0.2)),
      ...moodAt(t, [[0, 'neutral'], [quejaT - 0.1, 'worried'], [entT + 0.1, 'sly'], [payT + 0.3, 'happy']]) };
  } else if (t < c[8]) {                                                           // TREN: arriba, con la plata
    const x = trainX(t) - 0.95, y = 1.1 + 0.02 * Math.sin(t * 22);
    p = { x, y, z: 0.1, face: 0.3, squash: breathe(t), look: V(x, 2.6, 9), handR: V(x + 0.42, y + 1.62, 0.3), wR: 1, mood: 'happy', tilt: 0.08 * Math.sin(t * 5) };
  } else if (t < T_BACK) { lustig.root.visible = false; return; }
  else if (t < c[11]) {                                                            // vuelve a París, aparece la policía, huye
    const arrive = T_BACK + 1.7;
    if (t < huye2T) {
      const sc = win(t, poliT - 0.3, huye2T, 0.2), shake = win(t, intentaT, avisaT + 0.4, 0.25);
      p = t < arrive ? { ...go(t, T_BACK, arrive, -3.6, -0.6), handL: V(go(t, T_BACK, arrive, -3.6, -0.6).x - 0.3, 0.8, 0.2), wL: 1, mood: 'happy' }
        : { x: -0.6, face: lerp(0.35, 0.8, shake), squash: breathe(t), y: hop(t, avisaT + 0.5, 0.25), look: t < avisaT + 0.5 ? V(0.6, 1.5, 3) : V(1.5, 1.4, 3),
            handL: V(-0.9, 0.8, 0.2), wL: 1, handR: V(0.0, 1.0, 0.42 + 0.02 * Math.sin(t * 9)), wR: shake,
            ...moodAt(t, [[0, 'happy'], [avisaT + 0.45, 'surprised'], [huye2T - 0.4, 'worried']]) };
    } else p = { ...go(t, huye2T, huye2T + 1.9, -0.6, -5.4, 0.74), handL: V(go(t, huye2T, huye2T + 1.9, -0.6, -5.4, 0.74).x - 0.3, 0.85, 0.2), wL: 1, mood: 'worried' };
  } else { lustig.root.visible = false; return; }
  if (p.handL === undefined && !p.walk) { p.handL = talk(t, p.x, p.z || 0, -1); p.wL = 0.85; }
  if (p.handR === undefined && !p.walk) { p.handR = talk(t, p.x, p.z || 0, 1, 1); p.wR = 0.85; }
  Pz(lustig, p, t, 0); lustig.head.getWorldPosition(Hd.l);
}

// ---------- Poisson ----------
const poisHome = V(PX0, 0, 0);
function posePoisson(t) {
  let p;
  if (t < c[1]) {                                                                  // apretón de manos; sostiene la valija
    const hs = 1 - prog(t, 1.75, 2.15), bagH = 1 - prog(t, cobraT, cobraT + 0.5);
    p = { x: PX0, face: -0.5, squash: breathe(t, 1), y: hop(t, suyaT + 0.2, 0.14, 0.45), look: t < 4.4 ? V(PX0, 1.45, 9) : V(PX0 - 0.7, 1.5, 4),
      handL: tmp.set(M.x, M.y + 0.05 * Math.sin(t * 10), M.z), wL: hs, handR: V(PX0 + 0.32, 0.85, 0.36), wR: bagH, mood: 'happy' };
    if (t > suyaT) { p.handR = V(PX0 + 0.45, 1.8, 0.3); p.wR = win(t, suyaT, c[1], 0.2); }
  } else if (t < c[2]) {                                                           // se queda solo; algo no le cierra
    const u = prog(t, c[1], c[1] + 1.2), x = lerp(PX0, 0.9, u), scratch = win(t, estafaT, engT + 1.0, 0.25);
    p = { x, face: lerp(-0.5, -0.1, u), squash: breathe(t, 1), tilt: 0.12 * scratch, look: t < engT ? V(x - 1.0, 1.5, 4) : V(x, 1.5, 9),
      handR: V(x + 0.22, 1.72, 0.22), wR: scratch, handL: V(x - 0.3, 0.9, 0.3), wL: 0,
      ...moodAt(t, [[0, 'happy'], [estafaT - 0.2, 'neutral'], [engT, 'surprised'], [engT + 0.7, 'worried']]) };
  } else if (t < T_HOTEL || t >= T_TRAIN && t < T_POL - 0.001 && false) { poisson.root.visible = false; return; }
  else if (t < c[6]) {                                                             // hotel: lo eligen
    const i = 2, x = DX[i], t0 = T_HOTEL + 0.1 * i, t1 = T_HOTEL + 1.1 + 0.14 * i;
    if (t < t1 + 0.15) p = { ...go(t, t0, t1, x + 3.4, x), mood: 'neutral' };
    else {
      const chosen = prog(t, eligeT + 0.3, eligeT + 0.9), nerv = win(t, poiT, c[6], 0.3), fid = Math.sin(t * 9);
      p = { x, face: -0.55, squash: settle(t, t1) * breathe(t, 2), lean: 0.1 * Math.sin((t - t1) * 3) * (1 - chosen),
        y: hop(t, eligeT + 0.1, 0.16) + hop(t, c[4] + 1.5, 0.1), look: chosen > 0.5 ? V(LH + 0.6, 1.4, 2.6) : V(HX - 1.2, 1.3, 2.8), tilt: 0.1 * nerv * Math.sin(t * 1.6),
        handL: V(x - 0.12 + 0.03 * fid, 0.98, 0.34), wL: nerv, handR: V(x + 0.12 - 0.03 * fid, 0.98, 0.34), wR: nerv,
        ...moodAt(t, [[0, 'neutral'], [c[4] + 0.15, 'surprised'], [eligeT, 'surprised'], [poiT, 'worried']]) };
    }
  } else if (t < c[7]) {                                                           // entiende la indirecta y paga
    const x = DX[2], give = win(t, payT - 0.1, payT + 0.6, 0.15), unders = win(t, entT, entT + 1.2, 0.2);
    p = { x, face: -0.9, squash: breathe(t, 2), y: hop(t, entT + 0.1, 0.16), look: V(Math.max(Hd.l.x, x - 1.3), 1.4, 2.6), tilt: 0.14 * win(t, quejaT, entT, 0.25),
      handR: V(x - 0.45, 0.95, 0.38), wR: Math.max(give, 0), handL: V(x - 0.1, 1.78, 0.25), wL: unders > 0.05 ? unders * (1 - give) : 0,
      ...moodAt(t, [[0, 'worried'], [entT, 'surprised'], [entT + 0.4, 'happy']]) };
  } else if (t < c[8]) { poisson.root.visible = false; return; }
  else if (t < T_BACK) {                                                           // comisaría: la vergüenza
    const walk = lin(t, T_POL, T_POL + 1.2), x = lerp(4.4, SX - 0.7, walk), shame = win(t, verT - 0.2, nuncaT + 0.1, 0.2), turn = prog(t, nuncaT, nuncaT + 0.35), away = t > nuncaT + 0.35;
    if (t < T_POL + 1.35) p = { ...go(t, T_POL, T_POL + 1.2, 4.4, SX - 0.7, 0.26), z: 0.6, mood: 'worried' };
    else if (!away) p = { x: SX - 0.7, z: 0.6, face: lerp(0.35, -0.4, turn), squash: breathe(t, 2), lean: 0.14 * shame, look: V(SX - 0.7, 0.9, 3), tilt: 0.05 * Math.sin(t * 8) * shame,
      handL: V(SX - 0.7 - 0.12, 1.34, 0.9), wL: shame, handR: V(SX - 0.7 + 0.12, 1.34, 0.9), wR: shame, ...moodAt(t, [[0, 'worried'], [verT, 'worried']]) };
    else p = { ...go(t, nuncaT + 0.35, nuncaT + 2.2, SX - 0.7, 2.6, 0.3), z: 0.6, mood: 'worried', look: V(SX - 2.0, 0.9, 3) };
  } else if (t < c[11]) { poisson.root.visible = false; return; }
  else {                                                                           // final: mira la torre
    p = { x: PX0, face: -0.3, squash: breathe(t, 3), look: V(PX0, 2.8, 4), tilt: 0.08 * Math.sin(t * 1.2), handL: V(PX0 - 0.35, 0.95, 0.3), wL: 0, mood: 'worried' };
    p.handR = V(PX0 + 0.22, 1.7, 0.22); p.wR = win(t, sigueT + 0.2, END + 1, 0.3);
  }
  if (p.handL === undefined && !p.walk) { p.handL = talk(t, p.x, p.z || 0, -1, 2); p.wL = 0.5; }
  Pz(poisson, p, t, 2); poisson.head.getWorldPosition(Hd.p);
}

// ---------- los otros chatarreros (hotel) y el que vuelve a aparecer en París ----------
function poseOthers(t) {
  others.forEach((d, j) => {
    const i = [0, 1, 3][j];
    d.root.visible = false;
    let p;
    if (t >= T_HOTEL && t < c[7]) {                                          // hotel
      const x = DX[i], t0 = T_HOTEL + 0.1 * i, t1 = T_HOTEL + 1.1 + 0.14 * i, ex = c[6] + 0.1 + 0.18 * j;
      if (t < t1 + 0.15) p = { ...go(t, t0, t1, x + 3.4, x), mood: 'neutral' };
      else if (t < ex) {
        const lean = 0.16 * win(t, c[4] + 0.2 + 0.05 * i, desT, 0.25), surp = win(t, tonT - 0.1, tonT + 1.4, 0.2), wild = prog(t, eligeT, eligeT + 0.4);
        p = { x, face: i === 3 ? -0.5 : -0.5, lean, squash: settle(t, t1) * breathe(t, i), y: hop(t, desT + 0.1 + 0.08 * i, 0.12, 0.32) + hop(t, tonT + 0.05 * i, 0.14, 0.35),
          look: t > eligeT + 0.3 ? V(DX[2], 1.4, 2.8) : V(LH + 0.7, 1.3, 2.8), tilt: 0.06 * Math.sin(t * 1.4 + i * 2),
          ...moodAt(t, [[0, 'neutral'], [desT, 'surprised'], [secretT + 1.8, 'neutral'], [tonT, 'surprised'], [tonT + 1.4, 'neutral'], [eligeT + 0.3, 'sly']]) };
        if (surp > 0.05) { p.handR = V(x + 0.28, 1.75, 0.25); p.wR = surp; }
      } else if (j === 2) p = { ...go(t, ex, ex + 2.0, x, HX + 5.4, 0.5), z: 0 };
      else p = { ...go(t, ex, ex + 2.2, x, HX - 4.6, 0.5), z: -0.75 * prog(t, ex, ex + 0.25) };
      if (t > ex + 2.5) return;
    } else if (j === 2 && t >= intentaT - 1.0 && t < c[11]) {                      // París: el nuevo chatarrero
      const x0 = 0.6, arrive = intentaT - 0.2, ex = huye2T + 0.2, dir = prog(t, ex, ex + 0.3);
      if (t < arrive) p = { ...go(t, arrive - 1.2, arrive, 3.8, x0, 0.46), z: 0.1 };
      else if (t < ex) p = { x: x0, z: 0.1, face: -0.6, squash: breathe(t, 3), look: t < avisaT ? V(-0.2, 1.4, 3) : V(1.6, 1.4, 3), tilt: 0.05 * Math.sin(t * 1.4), y: hop(t, avisaT, 0.1),
        handL: t >= avisaT ? V(x0 + 0.5, 1.4, 0.3) : tmp.set(0.0, 1.0, 0.42 + 0.02 * Math.sin(t * 9)), wL: t < avisaT ? win(t, intentaT, intentaT + 1.0, 0.2) : win(t, avisaT, poliT + 0.4, 0.2),
        ...moodAt(t, [[0, 'happy'], [avisaT, 'angry']]) };
      else p = { ...go(t, ex, ex + 1.8, x0, 5.6, 0.5), z: 0.1 };
    } else return;
    if (p.handL === undefined && !p.walk) { p.handL = talk(t, p.x, p.z || 0, -1, j + 3); p.wL = 0.4; }
    Pz(d, p, t, 1 + j * 1.7); if (j === 0) d.head.getWorldPosition(Hd.d0); if (j === 1) d.head.getWorldPosition(Hd.d1);
  });
}

// ---------- policía ----------
function posePolice(t) {
  police.root.visible = false;
  if (t < avisaT + 0.3 || t >= c[11]) return;
  const stop = poliT + 0.4, run = huye2T + 0.4;
  let p;
  if (t < stop) p = { ...go(t, avisaT + 0.4, stop, 4.8, 1.6, 0.5), z: 0.35 };
  else if (t < run) p = { x: 1.6, z: 0.35, face: -0.6, squash: settle(t, stop) * breathe(t, 5), look: V(Hd.l.x, 1.4, 2.6), y: hop(t, stop + 0.4, 0.1),
    handR: V(1.2, 1.25 + 0.1 * Math.sin(t * 16), 0.55), wR: back(lin(t, stop + 0.05, stop + 0.3)), mood: 'angry' };
  else p = { ...go(t, run, run + 1.9, 1.6, -5.6, 0.72), z: 0.35, mood: 'angry' };
  Pz(police, { mood: 'angry', ...p }, t, 5); police.head.getWorldPosition(Hd.cop);
}

// ---------- cámara ----------
k.shots([
  // 0-5.7 PARÍS: apretón con la torre y el cartel -> primer plano -> detalle de la valija -> contrapicado de la torre -> los dos
  { t: 0, pos: [0, 1.3, 5.8], look: [0, 1.3, 0] },
  { t: 1.6, pos: [-0.35, 1.5, 2.8], look: [-0.45, 1.45, 0] },
  { t: 2.4, pos: [0, 1.0, 4.3], look: [0, 0.95, 0] },
  { t: 3.3, pos: [0, 0.5, 5.4], look: [0, 3.0, -5] },
  { t: 4.6, pos: [0, 1.3, 5.5], look: [0, 1.3, 0] },
  // 5.7-10 el engañado, solo
  { t: c[1], pos: [0.9, 1.45, 3.8], look: [0.9, 1.4, 0] },
  { t: 7.3, pos: [0.9, 1.5, 2.5], look: [0.9, 1.45, 0] },
  { t: 8.7, pos: [0.8, 0.4, 3.4], look: [0.9, 1.7, 0] },
  // 10-14.4 CAFÉ
  { t: c[2], pos: [CX, 1.4, 5.2], look: [CX, 1.35, 0], cut: true },
  { t: 11.4, pos: [CX - 0.15, 1.15, 1.9], look: [CX - 0.15, 1.1, 0] },
  { t: 12.6, pos: [CX + 0.45, 1.6, 6.8], look: [CX + 0.45, 2.4, 0] },
  // 14.4-19 OFICINA
  { t: c[3], pos: [OX, 1.5, 5.4], look: [OX, 1.4, 0], cut: true },
  { t: 15.5, pos: [OX + 0.58, 1.0, 1.9], look: [OX + 0.58, 0.85, 0.1] },
  { t: 16.9, pos: [OX, 1.55, 2.7], look: [OX, 1.6, -0.5] },
  // 19-21.6 HOTEL
  { t: T_HOTEL, pos: [HX + 0.25, 1.6, 8.8], look: [HX + 0.25, 1.5, 0], cut: true },
  { t: 20.3, pos: [HX + 0.9, 2.3, 7.6], look: [HX + 0.9, 2.4, 0] },
  { t: c[4], pos: [HX - 0.2, 1.5, 5.8], look: [HX - 0.2, 1.4, 0] },
  { t: 23.2, pos: [HX - 0.75, 1.5, 3.2], look: [HX - 0.75, 1.25, 0.5] },
  { t: 25.1, pos: [HX + 2.5, 1.2, 4.8], look: [HX + 2.5, 1.0, 0] },
  { t: 26.8, pos: [HX + 1.15, 1.5, 5.4], look: [HX + 1.15, 1.4, 0] },
  // 27.6-34.4 la elección de Poisson
  { t: c[5], pos: [HX + 0.5, 1.7, 9.0], look: [HX + 0.5, 1.5, 0] },
  { t: 29.35, pos: [HX + 1.2, 1.8, 4.4], look: [HX + 1.2, 1.6, 0] },
  { t: 30.45, pos: [HX + 1.25, 1.55, 2.6], look: [HX + 1.25, 1.5, 0] },
  { t: 32.4, pos: [HX + 1.05, 1.5, 6.2], look: [HX + 1.05, 1.4, 0] },
  // 34.4-39.8 la coima
  { t: c[6], pos: [HX + 0.8, 1.5, 6.2], look: [HX + 0.8, 1.4, 0] },
  { t: 36.0, pos: [HX + 0.6, 1.5, 2.5], look: [HX + 0.6, 1.45, 0] },
  { t: 37.5, pos: [HX + 1.3, 1.55, 2.5], look: [HX + 1.3, 1.5, 0] },
  { t: 38.7, pos: [HX + 1.0, 1.0, 3.8], look: [HX + 1.0, 0.95, 0] },
  // 39.8-42 TREN
  { t: T_TRAIN, pos: [TX - 0.9, 1.7, 9], look: [TX - 0.9, 2.0, 0], cut: true },
  { t: 40.95, pos: [TX - 0.4, 2.4, 4.8], look: [TX - 0.4, 2.5, 0] },
  // 42-45.7 la comisaría
  { t: T_POL, pos: [5.7, 1.6, 8.4], look: [5.7, 1.5, 0], cut: true },
  { t: 43.2, pos: [SX - 0.7, 1.5, 2.7], look: [SX - 0.7, 1.45, 0.4] },
  { t: 44.55, pos: [5.8, 1.3, 4.8], look: [5.8, 1.35, 0] },
  // 45.7-50.9 vuelve a París
  { t: T_BACK, pos: [-1.4, 1.5, 8.4], look: [-1.4, 1.5, 0], cut: true },
  { t: 47.1, pos: [-0.65, 1.55, 2.7], look: [-0.65, 1.5, 0] },
  { t: 48.5, pos: [0.1, 1.9, 8.6], look: [0.1, 1.9, 0] },
  { t: 49.8, pos: [0.0, 1.4, 5.2], look: [0.0, 1.4, 0] },
  // 50.9-54.4 la policía
  { t: c[10], pos: [0.5, 1.5, 7.4], look: [0.5, 1.4, 0] },
  { t: 52.2, pos: [-0.9, 1.55, 2.6], look: [-0.9, 1.5, 0] },
  { t: 53.15, pos: [-1.3, 1.3, 7.2], look: [-1.3, 1.3, 0] },
  { t: 54.2, pos: [-3.6, 1.3, 7.2], look: [-3.6, 1.3, 0], glide: true },
  // 54.4-57.8 la torre sigue
  { t: c[11], pos: [0, 1.25, 6.5], look: [0, 1.25, 0], cut: true },
  { t: 56.4, pos: [0.2, 0.7, 5.6], look: [0.2, 3.0, -5] },
]);

// ---------- carteles ----------
{ const t0 = tag({ text: 'París, 1925', big: true, off: [540, 250], from: -0.6, to: 1.5 }); Object.assign(t0.el.style, { background: '#1e1428', padding: '8px 30px 10px', borderRadius: '16px' }); }
tag({ text: '¡No era suya!', big: true, off: [540, 250], from: suyaT - 0.2, to: c[1] });
tag({ text: '¿Qué hizo?', big: true, off: [540, 330], from: engT - 0.3, to: c[2] });
tag({ text: 'El diario', at: () => news.position, off: [250, -300], from: diarioT, to: segunT + 0.6 });
tag({ text: 'Mantenerla: carísimo', big: true, off: [540, 300], from: caroT - 0.25, to: c[3] });
tag({ text: 'Papel oficial falso', at: () => DESK, off: [250, -340], from: falsT + 0.4, to: pasarT });
tag({ text: 'Funcionario falso', at: () => Hd.l, off: [230, -240], from: pasarT + 0.2, to: citaT });
tag({ text: 'Hotel de lujo', big: true, off: [540, 330], from: hotelT - 0.2, to: c[4] });
tag({ text: '¡Secreto!', big: true, off: [540, 300], from: secretT - 0.2, to: desT });
tag({ text: '7.000 toneladas', big: true, off: [540, 300], from: tonT - 0.1, to: c[5] });
tag({ text: 'André Poisson', at: () => Hd.p, off: [-120, -300], from: poiT + 0.1, to: insT });
tag({ text: 'Inseguro', big: true, off: [540, 190], from: insT - 0.15, to: negT });
tag({ text: '¡Soborno!', big: true, off: [540, 190], from: entT - 0.1, to: payT - 0.1 });
tag({ text: '→ Austria', big: true, off: [540, 300], from: austT - 0.4, to: c[8] });
tag({ text: 'Vergüenza', big: true, off: [540, 300], from: verT - 0.2, to: nuncaT - 0.1 });
tag({ text: 'Nunca lo denunció', big: true, off: [540, 300], from: nuncaT - 0.1, to: c[9] });
tag({ text: 'Según se cuenta…', big: true, off: [540, 300], from: segun2T - 0.1, to: intentaT - 0.1 });
tag({ text: '¡Otra vez!', big: true, off: [540, 300], from: intentaT, to: avisaT });
tag({ text: '¡Policía!', big: true, off: [540, 300], from: poliT - 0.1, to: huye2T - 0.1 });
tag({ text: '→ Estados Unidos', big: true, off: [540, 300], from: usaT - 0.2, to: c[11] });
tag({ text: 'Nunca fue suya', big: true, off: [540, 300], from: nuncaFT - 0.15, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(cobraT, 'tap', 0.7); sfx(vendT, 'pop', 0.8);
sfx(falsT + 0.3, 'thud', 0.5); sfx(falsT + 0.95, 'thud', 0.5);
sfx(tonT, 'riser_to', 0.9); sfx(tonT, 'boom', 0.5);
sfx(desT + 0.25, 'clang', 0.6);
sfx(eligeT + 0.8, 'tap', 0.6);
sfx(payT + 0.1, 'tap', 0.7); sfx(huyeT, 'whoosh', 0.8);
sfx(yT, 'riser_to', 1); sfx(yT, 'boom', 0.55);              // impacto: Poisson nunca lo denuncia (el riser termina cuando arranca la voz)
sfx(intentaT + 0.3, 'pop', 0.7); sfx(poliT + 0.4, 'pop', 0.8); sfx(huye2T, 'whoosh', 0.9);
sfx(nuncaFT, 'thud', 0.5);
rep.visible = true;
[0, 1, 2, 3, 4, 5].forEach(i => sfx(tonT - 0.35 + 0.1 * i + 0.4, 'thud', 0.35));

// ---------- cuadro ----------
k.follow(t => t < c[2] ? Hd.p : Hd.l);
k.run(t => {
  seal.visible = false; stamper.visible = false; bag.visible = false;
  [bulb, qMark, bang, bang2, ...coinsC, ...cash].forEach(m => { m.visible = false; });
  sweat.forEach(m => { m.visible = false; }); speed.forEach(m => { m.visible = false; });
  poseLustig(t); posePoisson(t); poseOthers(t); posePolice(t);
  if (t >= T_HOTEL && t < c[7]) { poseLustig(t); posePoisson(t); }               // segunda pasada: ya se conocen las cabezas
  if (t >= avisaT && t < c[11]) poseLustig(t);
  news.visible = t >= c[2] && t < c[3];

  // PARÍS: cartel de VENDIDA (arranca visible y con rebote al vender), SE VENDE la segunda vez
  const vs = t < 7.0 ? 1 + 0.12 * hop(t, vendT - 0.1, 1, 0.5) : t < 7.3 ? 1 - prog(t, 7.0, 7.3) : t >= c[11] ? 1 : 0;
  vendida.visible = vs > 0; vendida.position.set(0, 3.0, -4.55); vendida.scale.setScalar(Math.max(vs, 0.001)); vendida.rotation.z = -0.08 + 0.03 * Math.sin(t * 2.2);
  const ss = popIn(t, intentaT + 0.1, avisaT + 0.2); seVende.visible = ss > 0.01; seVende.position.set(0, 2.75, -4.55); seVende.scale.setScalar(Math.max(ss, 0.001)); seVende.rotation.z = 0.05 * Math.sin(t * 3);

  // el cartel de la torre del café: óxido y plata que se va
  towerC.rust.forEach((m, i) => { const u = back(lin(t, caroT - 0.7 + i * 0.13, caroT - 0.45 + i * 0.13)) * (t >= c[2] && t < c[3] ? 1 : 0); m.visible = u > 0.01; m.scale.setScalar(Math.max(u, 0.001)); });
  coinsC.forEach((m, i) => { const u = lin(t, caroT - 0.2 + i * 0.16, caroT + 1.2 + i * 0.16); glyphAt(m, tmp2.set(CX + 1.7 + (i - 1.5) * 0.35, 1.5 + i * 0.3, -9), 0, 0.2 + 1.5 * u, t >= c[2] && t < c[3] && u > 0 && u < 1 ? (1 - prog(u, 0.7, 1)) * back(u * 4) * 3 : 0, 0.3 * Math.sin(t * 5 + i)); });
  if (t >= c[2] && t < c[3]) glyphAt(bulb, Hd.l, 0.0, 0.7, popIn(t, caroT + 0.5, c[3] - 0.1), 0.1 * Math.sin(t * 8));

  // HOTEL: maqueta que se desarma, vigas, flecha, signos
  const apart = t >= desT && t < c[5] + 3 ? back(lin(t, desT + 0.25, desT + 0.7)) : (t >= c[5] + 3 ? 1 : 0);
  model.parts.forEach((g, i) => { g.position.set([0, -0.35, 0.3][i] * apart, g.userData.y0 + [0, 0.45, 1.0][i] * apart, 0); g.rotation.z = [0, 0.12, -0.16][i] * apart; });
  model.root.visible = t >= T_HOTEL && t < c[7];
  beams.forEach((g, i) => { const d = g.userData, s0 = tonT - 0.9 + 0.12 * i, u = lin(t, s0, s0 + 0.42), land = s0 + 0.42;
    g.visible = t >= s0 && t < c[7]; const bounce = t > land ? 0.1 * Math.exp(-8 * (t - land)) * Math.abs(Math.cos(18 * (t - land))) : 0;
    g.position.set(d.x, d.y + 3.5 * (1 - u * u) + bounce, d.z); g.rotation.z = (i % 2 ? 0.015 : -0.02) * (t > land ? 1 : 0); });
  const picking = t >= c[5] && t < poiT + 0.5;
  arrow.visible = picking;
  if (picking) { const seq = [3, 1, 0, 3, 1, 0, 2], u = Math.min(Math.floor((t - (c[5] + 0.45)) / 0.32), 6), i = seq[Math.max(u, 0)], kk = prog(t, eligeT + 0.5, eligeT + 0.9);
    arrow.position.set(lerp(DX[i], DX[2], t >= eligeT + 0.5 ? 1 : 0), 2.15 + 0.1 * Math.sin(t * 9) + 0.2 * Math.sin(PI * kk), 0); arrow.rotation.y = t * 3; }
  if (t >= c[6] && t < c[8]) {                                                   // valija: de Poisson a Lustig
    bag.visible = true; poisson.hand(0, tmp); lustig.hand(0, tmp2);
    if (t < payT) { poisson.hand(1, tmp); bag.position.copy(tmp).add(tmp3.set(0, 0, 0)); }
    else bag.position.copy(tmp).lerp(lustig.hand(0, tmp2), prog(t, payT + 0.1, payT + 0.45));
    if (t >= payT + 0.45) lustig.hand(0, bag.position);
    if (t >= c[7]) lustig.hand(0, bag.position);
    bag.scale.setScalar(1 + 0.2 * win(t, payT + 0.3, payT + 0.65, 0.12));
  }
  if (t < c[2]) {                                                                // valija en el primer apretón
    bag.visible = true;
    if (t < cobraT) poisson.hand(1, bag.position); else { poisson.hand(1, tmp); lustig.hand(0, tmp2); bag.position.copy(tmp).lerp(tmp2, prog(t, cobraT + 0.05, cobraT + 0.55)); }
    bag.position.y += 0.2; bag.scale.setScalar(1.15);
    cash.forEach((m, i) => { const u = lin(t, cobraT + 0.1 + i * 0.1, cobraT + 1.1 + i * 0.1); glyphAt(m, tmp3.set(0, 0.4, 0.6), (i - 2.5) * 0.1, 0.5 * u, u > 0 && u < 1 ? back(u * 3) * (1 - prog(u, 0.7, 1)) * 0.6 : 0, 0.4 * Math.sin(t * 5 + i)); });
  }
  if (t >= T_HOTEL && t < c[7] && t >= payT - 0.1 && t < c[7]) cash.forEach((m, i) => { const u = lin(t, payT + 0.15 + i * 0.1, payT + 1.15 + i * 0.1); glyphAt(m, tmp3.set(HX + 0.95, 0.9, 0.6), (i - 2.5) * 0.25, 0.1 + 0.9 * u, u > 0 && u < 1 ? back(u * 3) * (1 - prog(u, 0.7, 1)) * 0.6 : 0, 0.4 * Math.sin(t * 5 + i)); });
  if (t >= T_HOTEL && t < c[6]) glyphAt(qMark, Hd.p, 0.05, 0.66, popIn(t, poiT + 0.4, c[6] - 0.3), 0.12 * Math.sin(t * 6));
  if (t >= c[6] && t < c[7]) glyphAt(bang, Hd.p, 0.05, 0.66, popIn(t, entT + 0.05, payT + 0.2), 0);
  if (t < c[2]) glyphAt(qMark, Hd.p, 0.05, 0.66, popIn(t, engT + 0.1, c[2] - 0.1), 0.12 * Math.sin(t * 6));
  if (t >= T_BACK && t < c[11]) glyphAt(bang2, Hd.l, 0, 0.66, popIn(t, avisaT + 0.45, huye2T + 0.2), 0.1 * Math.sin(t * 9));
  if (t >= c[11]) glyphAt(qMark, Hd.p, 0.05, 0.66, popIn(t, c[11] + 0.3, END + 1), 0.12 * Math.sin(t * 6));
  sweat.forEach((m, i) => { const on = (t >= eligeT + 0.2 && t < c[6]) || (t >= verT - 0.3 && t < T_BACK) || (t >= c[11]) || (t >= engT + 0.7 && t < c[2]), u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1;
    m.visible = on; if (!on) return; m.position.set(Hd.p.x + s * (0.3 + 0.25 * u), Hd.p.y + 0.22 + 0.3 * u - 0.6 * u * u, 0.25); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  const running = t > huye2T + 0.2 && t < huye2T + 1.2;
  speed.forEach((m, i) => { m.visible = running; if (!running) return; m.position.set(Hd.l.x + 0.55 + 0.14 * ((i * 3) % 5) + 0.2 * Math.sin(t * 40 + i), 0.45 + i * 0.26, 0.1); m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); });
  puff1(t, huye2T + 0.2, -0.9, 0, 1); puff2(t, huye2T + 0.45, 1.6, 0.35, 1); puff3(t, 5.9, LX0, 0, 1);

  // TREN
  const tx = trainX(t); train.position.x = tx; train.position.y = 0.01 * Math.sin(t * 22); train.visible = t >= T_TRAIN && t < c[8];
  trainWheels.forEach(w => { w.rotation.z = -tx / 0.19; });
  smoke.forEach((m, i) => { m.visible = train.visible; const u = (t * 1.3 + i / 5) % 1; m.position.set(tx + 1.35 - 1.5 * u, 1.65 + 1.3 * u, 0.1); m.scale.setScalar(0.6 + 1.6 * u); m.material.opacity = 0.9 * (1 - u); });
});
