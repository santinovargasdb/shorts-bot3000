// Episodio: los taxis del Marne (septiembre de 1914). Siete decorados uno al lado del otro en x:
// PARÍS (0: calle con fachadas y la Torre Eiffel al fondo), MAPA (40: Francia vista desde arriba y la flecha alemana),
// DESPACHO (80: Gallieni, y después el Tesoro que paga), INVÁLIDOS (120: de noche, los taxis se juntan y suben los
// soldados), RUTA (160: la caravana de noche; el fondo corre y los taxis quedan en cuadro), FRENTE (200: amanecer,
// los alemanes retroceden y pasa el tren) y MUSEO (240: la balanza del historiador y el taxi en su pedestal).
// Tiempos de out/taxis/timing.json (python -m anim3d.narrar taxis).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, painting, lamp, hills } from '/lib/decor.js';
import { gradientTex } from '/lib/kit.js';

const k = await setup('taxis');
const { scene, c, at, END, sfx, tag, BIG, camera } = k;
const PX = 0, MX = 40, OX = 80, IX = 120, RX = 160, FX = 200, UX = 240, KX = 280;   // KX: primer plano del taxímetro (inserto)
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);

// ---------- tiempos (palabras) ----------
const solT = at('soldados', 0), taxiT = at('taxi', 0), enT = at('en', 1.2), meterT0 = at('taximetro', 0), corr1T = at('corriendo', 0);
const alemT = at('alemanes', c[1]), avT = at('estan', c[1]), cercaT = at('cerca', c[1]), capT = at('capital', c[1]), caerT = at('caer', c[1]);
const trenT = at('trenes', c[2]), alcT = at('alcanzan', c[2]), galT = at('general', c[2]), ideaT = at('idea', c[2]), locaT = at('loca', c[2]);
const peroT = trenT - 0.15, necT = trenT;
const reqT = at('requisar', c[3]), taxis3T = at('taxis', c[3]);
const nocheT = at('noche', c[4]), seisT = at('seiscientos', c[4]), renT = at('renault', c[4]), juntT = at('juntan', c[4]), invT = at('invalidos', c[4]);
const cincoT = at('cinco', c[5]), cuatroT = at('cuatro', c[5]), unoT = at('uno', cuatroT), chofT = at('chofer', c[5]);
const rarT = at('raro', c[6]), senT = at('senores', c[6]), jovT = at('jovenes', c[6]), guerT = at('guerra', c[6]);
const salenT = at('salen', c[7]), caravT = at('caravana', c[7]), rutaT = at('ruta', c[7]), luzT = at('luz', c[7]), adelT = at('adelante', c[7]);
const loT = at('lo', c[8]), mejorT = at('mejor', c[8]), metT = at('taximetros', c[8]), corrT = at('corriendo', c[8]), asi8T = at('asi', c[8]), estT = at('estado', c[8]), pagaT = at('paga', c[8]), setT = at('setenta', c[8]), franT = at('francos', c[8]);
const retT = at('retroceden', c[9]), batT = at('batalla', c[9]), marneT = at('marne', c[9]), ganaT = at('gana', c[9]), pero9T = at('pero', c[9]), ganaronT = at('ganaron', c[9]);
const cuat10T = at('cuatro', c[10]), casiT = at('casi', c[10]), tren10T = at('tren', c[10]);
const histT = at('historiadores', c[11]), simbT = at('simbolico', c[11]), decT = at('decisivo', c[11]), pero11T = at('pero', c[11]), leyT = at('leyenda', c[11]), vezT = at('vez', leyT), guer12T = at('guerra', leyT);
const T_OFF2 = asi8T;                                  // vuelve al despacho: el Estado paga

// ---------- cielo y luz por lugar ----------
const SKY_DAY = scene.background;
const SKY_NIGHT = gradientTex([[0, '#0e1433'], [0.55, '#22306a'], [1, '#4b4a85']]);
const SKY_DAWN = gradientTex([[0, '#6f8fd0'], [0.5, '#f4b78c'], [1, '#ffe2ae']]);
const AMB = scene.children.find(o => o.isAmbientLight), SUN = k.light.sun;

// ---------- piezas propias ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const drawFR = (g, W, H) => { ['#2f4fa8', '#ffffff', '#d63c3c'].forEach((col, i) => { g.fillStyle = col; g.fillRect(i * W / 3, 0, W / 3 + 1, H); }); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); };
const flags = [];
function makeFlag(parent, draw, w, h, x, y, z, pole = 2.2) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  if (pole > 0) {
    const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, pole, 10), flat(0xe8e2d0)), 0.012); p.position.y = pole / 2; g.add(p);
    const knob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), flat(0xffd23a)), 0.012); knob.position.y = pole + 0.04; g.add(knob);
  }
  const geo = new THREE.PlaneGeometry(w, h, 14, 2); geo.translate(w / 2 + 0.03, 0, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: cvTex(256, Math.round(256 * h / w), draw), side: THREE.DoubleSide }));
  m.position.y = pole > 0 ? pole - h / 2 - 0.05 : 0; g.add(m);
  const pos = geo.attributes.position, x0 = Float32Array.from({ length: pos.count }, (_, i) => pos.getX(i)), ph = flags.length * 1.7;
  flags.push(t => { for (let i = 0; i < pos.count; i++) { const u = x0[i] / w; pos.setZ(i, 0.1 * w * u * Math.sin(u * 7 - t * 7 + ph)); } pos.needsUpdate = true; });
  return g;
}
const halos = [];
/** Resplandor redondo (faroles de noche): siempre mira a cámara. */
function halo(parent, color, r, opacity = 0.35) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }));
  m.renderOrder = 5; parent.add(m); halos.push(m); m.userData.o0 = opacity; return m;
}

// ---------- la Torre Eiffel (misma construcción que el episodio aprobado) ----------
const TW = [[0, 1.3], [0.6, 0.98], [1.25, 0.72], [1.85, 0.52], [2.45, 0.38], [3.1, 0.26], [3.8, 0.17], [4.5, 0.1], [4.95, 0.06]];
const widthAt = y => { for (let i = 1; i < TW.length; i++) if (y <= TW[i][0]) return lerp(TW[i - 1][1], TW[i][1], (y - TW[i - 1][0]) / (TW[i][0] - TW[i - 1][0])); return 0.03; };
const ARCH = [[0, 0.84], [0.3, 0.8], [0.55, 0.68], [0.76, 0.48], [0.9, 0.24], [0.96, 0]];
const innerAt = y => { if (y >= 0.96) return 0; for (let i = 1; i < ARCH.length; i++) if (y <= ARCH[i][0]) return lerp(ARCH[i - 1][1], ARCH[i][1], (y - ARCH[i - 1][0]) / (ARCH[i][0] - ARCH[i - 1][0])); return 0; };
function makeTower(x, y, z, s, IRON = 0x9a7f66, IRON_DARK = 0x6a5646) {
  const tower = new THREE.Group(); tower.position.set(x, y, z); tower.scale.setScalar(s); scene.add(tower);
  function lattice(g, y0, a, b, xl, xr, cols) {
    const L = yy => [xl(y0 + yy), yy], R = yy => [xr(y0 + yy), yy], mix = (p, q, kk) => [lerp(p[0], q[0], kk), p[1]];
    k.stroke(g, [L(a), R(a)], 0.03, false, 0.012);
    for (let cc = 0; cc < cols; cc++) {
      const a0 = mix(L(a), R(a), cc / cols), a1 = mix(L(a), R(a), (cc + 1) / cols), b0 = mix(L(b), R(b), cc / cols), b1 = mix(L(b), R(b), (cc + 1) / cols);
      k.stroke(g, [a0, b1], 0.02, false, 0.012); k.stroke(g, [a1, b0], 0.02, false, 0.012);
      if (cc) k.stroke(g, [a0, b0], 0.02, false, 0.012);
    }
  }
  function part(y0, y1, { arch = false, deck = 0, rows = 4 } = {}) {
    const n = 10, ys = Array.from({ length: n + 1 }, (_, i) => lerp(y0, y1, i / n));
    let pts = [...ys.map(yy => [-widthAt(yy), yy - y0]), ...ys.slice().reverse().map(yy => [widthAt(yy), yy - y0])];
    if (arch) pts = [...pts, ...ARCH.map(([yy, xx]) => [xx, yy]), ...ARCH.slice(0, -1).reverse().map(([yy, xx]) => [-xx, yy])];
    const g = k.poly(tower, pts, IRON, 0.06); g.position.y = y0;
    for (let kk = 0; kk < rows; kk++) {
      const a = (y1 - y0) * kk / rows + 0.02, b = (y1 - y0) * (kk + 1) / rows - 0.02, w = widthAt(y0 + a);
      if (arch && innerAt(a) > 0.05) { lattice(g, y0, a, b, yy => -widthAt(yy), yy => -Math.max(innerAt(yy), 0.02), 1); lattice(g, y0, a, b, yy => Math.max(innerAt(yy), 0.02), yy => widthAt(yy), 1); }
      else lattice(g, y0, a, b, yy => -widthAt(yy), yy => widthAt(yy), w > 0.45 ? 3 : w > 0.2 ? 2 : 1);
    }
    if (arch) k.stroke(g, [...ARCH.map(([yy, xx]) => [xx * 0.93, yy * 0.93]), ...ARCH.slice(0, -1).reverse().map(([yy, xx]) => [-xx * 0.93, yy * 0.93])].map(([xx, yy]) => [xx, yy + 0.07]), 0.03, false, 0.012);
    if (deck) {
      const w = widthAt(y0) + deck, d = k.poly(g, [[-w, -0.06], [-w, 0.09], [w, 0.09], [w, -0.06]], IRON_DARK, 0.045); d.position.z = 0.015;
      for (let xx = -w + 0.08; xx < w - 0.02; xx += 0.12) k.stroke(g, [[xx, 0.09], [xx, 0.2]], 0.018, false, 0.02);
      k.stroke(g, [[-w, 0.2], [w, 0.2]], 0.022, false, 0.02);
    }
    return g;
  }
  part(0, 1.25, { arch: true, rows: 5 }); part(1.25, 2.45, { deck: 0.14, rows: 4 }); const top = part(2.45, 4.95, { deck: 0.1, rows: 9 });
  const yy = 4.95 - 2.45;
  const cab = k.poly(top, [[-0.1, yy], [-0.1, yy + 0.16], [0.1, yy + 0.16], [0.1, yy]], IRON_DARK, 0.04); cab.position.z = 0.015;
  k.stroke(top, [[0, yy + 0.16], [0, yy + 0.62]], 0.03, false, 0.02);
  [0x3b5fc4, 0xffffff, 0xd63c3c].forEach((col, i) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.15), basic(col)); f.position.set(0.055 + i * 0.08, yy + 0.53, 0.02); top.add(f); });
  return tower;
}

// ---------- el taxi Renault AG ("taxi de la Marne") ----------
const RED = 0xc8302a, RED_D = 0x8f2228, BLACK = 0x23262d, BRASS = 0xd9a441, WOOD = 0xc08a54, LEATHER = 0x3a2a22, TIRE = 0x2a2a30;
const TR = 0.34;
// asientos (en coordenadas del taxi: +x = adelante, -z = lado del chofer, que con el taxi mirando a la izquierda queda hacia cámara)
const SEATS = [[0.36, 0.3, -0.22], [0.36, 0.3, 0.24], [-0.22, 0.2, -0.25], [-0.62, 0.3, 0.22], [-0.98, 0.2, -0.25], [-1.32, 0.3, 0.22]];
function meterFace() { const cv = document.createElement('canvas'); cv.width = 200; cv.height = 280; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { cv, t, last: '' }; }
function drawMeter(m, val) {
  const s = val.toFixed(2).replace('.', ',').padStart(6, '0'); if (s === m.last) return; m.last = s;
  const g = m.cv.getContext('2d'), W = 200, H = 280;
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#d9a441'; g.beginPath(); g.roundRect(8, 8, W - 16, H - 16, 22); g.fill();
  g.fillStyle = '#f6efd9'; g.beginPath(); g.roundRect(22, 22, W - 44, H - 44, 12); g.fill();
  g.fillStyle = '#1e1428'; g.font = '800 21px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('TAXIMÈTRE', W / 2, 54);
  const n = s.length, bw = 25.5, x0 = W / 2 - n * bw / 2;
  for (let i = 0; i < n; i++) {
    const ch = s[i]; if (ch === ',') { g.fillStyle = '#c8302a'; g.beginPath(); g.arc(x0 + i * bw + bw / 2, 150, 6, 0, 7); g.fill(); continue; }
    g.fillStyle = '#1e1428'; g.fillRect(x0 + i * bw + 1, 74, bw - 2, 84); g.fillStyle = '#ffffff'; g.font = '800 38px Montserrat'; g.fillText(ch, x0 + i * bw + bw / 2, 136);
  }
  g.fillStyle = '#c8302a'; g.font = '800 30px Montserrat'; g.fillText('FRANCS', W / 2, 200);
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.arc(W / 2, 234, 14, 0, 7); g.stroke();
  m.t.needsUpdate = true;
}
const sharedMeter = meterFace(); drawMeter(sharedMeter, 3.4);
function spokeWheel(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, TR, z); parent.add(g);
  g.add(outlined(new THREE.Mesh(new THREE.TorusGeometry(TR - 0.045, 0.047, 8, 30), flat(TIRE)), 0.012));
  g.add(new THREE.Mesh(new THREE.TorusGeometry(TR - 0.1, 0.02, 6, 26), flat(WOOD)));
  for (let i = 0; i < 12; i++) {
    const a = i * PI / 6, rc = 0.15, s = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.18, 0.026), flat(WOOD));
    s.position.set(Math.sin(a) * rc, Math.cos(a) * rc, 0); s.rotation.z = -a; g.add(s);
  }
  const hub = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.1, 14), flat(BRASS)), 0.01); hub.rotation.x = PI / 2; g.add(hub);
  return g;
}
function fender(parent, x, z) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(TR + 0.07, TR + 0.07, 0.26, 18, 1, true, PI / 2 + 0.15, PI - 0.5), flat(BLACK, { side: THREE.DoubleSide }));
  m.rotation.x = PI / 2; m.position.set(x, TR, z); parent.add(m); m.castShadow = true; return m;
}
const taxis = [];
function makeTaxi(live = false) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const wheels = [];
  for (const x of [-0.95, 0.95]) for (const z of [-0.64, 0.64]) { wheels.push(spokeWheel(root, x, z)); fender(body, x, z); }
  block(body, BLACK, -1.62, 1.55, 0.26, 0.36, 0.5, -0.5, 0.014);                          // chasis
  block(body, BLACK, -0.62, 0.6, 0.38, 0.42, 0.68, -0.68, 0.012);                          // estribo
  block(body, RED, -1.62, 0.1, 0.36, 1.05, 0.56, -0.56, 0.022);                            // caja trasera
  const doorPaint = (g, W, H) => {
    g.fillStyle = '#c8302a'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#f0c860'; g.lineWidth = 5; g.strokeRect(18, 16, W - 36, H - 34);
    const dx = W * 0.39, dw = W * 0.3; g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.roundRect(dx, 8, dw, H - 22, 16); g.stroke();
    g.strokeStyle = '#f0c860'; g.lineWidth = 4; g.beginPath(); g.roundRect(dx + 16, 26, dw - 32, H - 60, 10); g.stroke();
    g.fillStyle = '#d9a441'; g.fillRect(dx + dw - 40, H * 0.3, 26, 10); g.strokeStyle = '#1e1428'; g.lineWidth = 3; g.strokeRect(dx + dw - 40, H * 0.3, 26, 10);
    g.fillStyle = '#7a1c22'; g.fillRect(0, H - 22, W, 22); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
  };
  const dn = picture(body, 1.72, 0.69, -0.76, 0.705, -0.567, doorPaint, 512); dn.rotation.y = PI;
  picture(body, 1.72, 0.69, -0.76, 0.705, 0.567, doorPaint, 512);
  block(body, BLACK, -1.64, 0.12, 1.03, 1.08, 0.58, -0.58, 0.012);                         // moldura de la cintura
  // techo, parantes y respaldo trasero cerrado (con ventanita oval)
  for (const x of [-1.58, 0.08]) for (const z of [-0.53, 0.53]) block(body, BLACK, x - 0.035, x + 0.035, 1.05, 2.06, z + 0.03, z - 0.03, 0.01);
  for (const z of [-0.53, 0.53]) block(body, BRASS, 0.76, 0.8, 1.0, 2.06, z + 0.02, z - 0.02, 0.008);
  block(body, BLACK, -1.64, -1.54, 1.05, 2.06, 0.56, -0.56, 0.016);
  block(body, BLACK, -1.7, 0.86, 2.05, 2.15, 0.62, -0.62, 0.02);
  for (const z of [-0.57, 0.57]) block(body, BRASS, -1.55, 0.0, 2.15, 2.2, z + 0.02, z - 0.02, 0.006);       // baranda del techo
  // puesto del chofer: costado bajo, banco de cuero y respaldo
  block(body, BLACK, 0.1, 0.76, 0.36, 0.78, 0.5, -0.5, 0.016);
  block(body, LEATHER, 0.12, 0.5, 0.78, 0.9, 0.46, -0.46, 0.012);
  block(body, LEATHER, 0.1, 0.16, 0.9, 1.3, 0.5, -0.5, 0.012);
  block(body, WOOD, 0.72, 0.78, 0.36, 1.14, 0.5, -0.5, 0.014);                              // tablero de madera
  // capó "de pala" con persianas, y los radiadores a los costados del tablero (como el Renault de verdad)
  { const sh = new THREE.Shape([[0.78, 0.36], [1.55, 0.36], [1.55, 0.6], [1.44, 0.68], [0.78, 1.0]].map(p => new THREE.Vector2(...p)));
    const hg = new THREE.ExtrudeGeometry(sh, { depth: 0.74, bevelEnabled: false }); hg.translate(0, 0, -0.37); body.add(outlined(new THREE.Mesh(hg, flat(RED_D)), 0.02)); }
  for (const s of [-1, 1]) {
    const lv = picture(body, 0.42, 0.14, 1.2, 0.53, s * 0.375, (g, W, H) => { g.fillStyle = '#8f2228'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428'; for (let i = 0; i < 7; i++) g.fillRect(10 + i * (W - 20) / 7, H * 0.2, 7, H * 0.6); });
    if (s < 0) lv.rotation.y = PI;
    block(body, 0x3a3f4d, 0.66, 0.78, 0.42, 1.04, s * 0.66, s * 0.5, 0.012);
    block(body, BRASS, 0.65, 0.79, 1.04, 1.08, s * 0.67, s * 0.49, 0.008);
  }
  { const crank = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6), flat(0x8a8f99)), 0.008); crank.rotation.z = PI / 2; crank.position.set(1.62, 0.44, 0); body.add(crank); }
  // faroles de bronce a los costados del tablero y luz trasera roja
  const glass = [], lampHalos = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(0.86, 1.12, s * 0.6); body.add(g);
    g.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.17, 12), flat(BRASS)), 0.01));
    const cap = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.09, 12), flat(BLACK)), 0.008); cap.position.y = 0.13; g.add(cap);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), basic(0xfff0c0)); gl.position.set(0.05, 0, 0); g.add(gl); glass.push(gl);
    const h = halo(g, 0xffe39a, 0.2, 0.3); h.position.set(0.08, 0, 0); lampHalos.push(h);
  }
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), basic(0x8f2228)); tail.position.set(-1.66, 0.62, -0.42); body.add(tail);
  const tailHalo = halo(body, 0xff3a2a, 0.28, 0.45); tailHalo.position.set(-1.72, 0.62, -0.42);
  // bocina de pera
  const horn = new THREE.Group(); horn.position.set(0.3, 0.98, -0.58); body.add(horn);
  { const tb = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.013, 6, 14, PI), flat(BRASS)); tb.rotation.y = PI / 2; horn.add(tb);
    const bell = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 12, 1, true), flat(BRASS, { side: THREE.DoubleSide })), 0.006); bell.rotation.z = PI / 2; bell.position.set(0.13, -0.0, 0); horn.add(bell); }
  const bulb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), flat(0x1e1428)), 0.006); bulb.position.set(-0.12, -0.02, 0); horn.add(bulb);
  // volante
  const steer = new THREE.Group(); steer.position.set(0.6, 1.08, -0.22); steer.rotation.z = 0.5; body.add(steer);
  { const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 6, 22), flat(0x1e1428)), 0.006); r.rotation.y = PI / 2; steer.add(r);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 6), flat(0x1e1428)); col.rotation.z = PI / 2; col.position.x = 0.2; steer.add(col); }
  // taxímetro en el costado del chofer, con su banderita LIBRE
  const mt = live ? meterFace() : sharedMeter; if (live) drawMeter(mt, 0.75);
  const meter = new THREE.Group(); meter.position.set(0.62, 1.2, -0.62); body.add(meter);
  block(meter, BRASS, -0.1, 0.1, -0.14, 0.14, 0.07, -0.07, 0.012);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.238), new THREE.MeshBasicMaterial({ map: mt.t })); face.rotation.y = PI; face.position.z = -0.073; meter.add(face);
  const flagArm = new THREE.Group(); flagArm.position.set(0.02, 0.14, -0.04); meter.add(flagArm);
  { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 6), flat(0x1e1428)); rod.position.y = 0.08; flagArm.add(rod);
    const pl = k.sign('LIBRE', 0.2, 0.09, { bg: '#d63c3c', fg: '#ffffff' }); pl.rotation.y = PI; pl.position.set(0, 0.2, -0.012); flagArm.add(pl);
    const pl2 = k.sign('LIBRE', 0.2, 0.09, { bg: '#d63c3c', fg: '#ffffff' }); pl2.position.set(0, 0.2, 0.012); flagArm.add(pl2); }
  // carga: mochilas en el techo y fusiles que asoman por las ventanas
  const cargo = [];
  for (const [x0, x1, col] of [[-1.5, -1.05, 0x7a5a33], [-0.98, -0.55, 0x5f6a3a], [-0.48, -0.08, 0x7a5a33]]) cargo.push(block(body, col, x0, x1, 2.15, 2.37, 0.32, -0.3, 0.014));
  for (const [x, z, r] of [[-0.42, -0.42, 0.35], [-1.2, -0.44, -0.3], [-0.8, 0.42, 0.25]]) {
    const g = new THREE.Group(); g.position.set(x, 1.05, z); g.rotation.z = r; body.add(g);
    const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.75, 8), flat(0x3a3f4d)), 0.008); b.position.y = 0.37; g.add(b);
    block(g, 0x8a5a33, -0.03, 0.03, -0.05, 0.15, 0.03, -0.03, 0.008); cargo.push(g);
  }
  // escape
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 8), flat(0x3a3f4d)); pipe.rotation.z = PI / 2; pipe.position.set(-1.7, 0.3, -0.3); body.add(pipe);
  const tx = { root, body, wheels, meter: mt, flagArm, bulb, glass, lampHalos, tailHalo, tail, cargo, live, k: taxis.length * 1.7 };
  tx.place = (x, y, z, ry, dist, mv, t, { loaded = true, night = false, free = 0 } = {}) => {
    root.visible = true; root.position.set(x, y, z); root.rotation.y = ry;
    body.position.y = mv * 0.022 * Math.abs(Math.sin(t * 12 + tx.k)) + 0.006 * Math.sin(t * 22 + tx.k);
    body.rotation.x = mv * 0.012 * Math.sin(t * 7 + tx.k);
    wheels.forEach(w => { w.rotation.z = -dist / TR; });
    cargo.forEach(o => { o.visible = loaded; });
    glass.forEach(gl => gl.material.color.set(night ? 0xffd860 : 0xfff0c0));
    lampHalos.forEach(h => { h.visible = night; }); tailHalo.visible = night; tail.material.color.set(night ? 0xff4a3a : 0x8f2228);
    flagArm.rotation.x = PI / 2 * (1 - free);
    root.updateMatrixWorld(true);
  };
  root.visible = false; taxis.push(tx); return tx;
}
const hero = makeTaxi(true);
for (let i = 0; i < 5; i++) makeTaxi(false);
const fwdFace = ry => Math.atan2(Math.cos(ry), -Math.sin(ry));
const seatPos = (tx, i, out) => tx.body.localToWorld(out.set(...SEATS[i]));

// ---------- gente ----------
const LEG_GEO = new THREE.CylinderGeometry(0.046, 0.046, 1, 10), KNEE_GEO = new THREE.SphereGeometry(0.046, 10, 8);
/** Pantalón de color (las piernas de línea se vuelven pantalón; los pies quedan como botas). */
function trousers(tn, color) {
  const m = flat(color);
  tn.root.traverse(o => { if (!o.isMesh) return; const p = o.geometry.parameters || {};
    if (o.geometry.type === 'CylinderGeometry' && p.radiusTop === 0.02 && p.height === 1) { o.geometry = LEG_GEO; o.material = m; }
    else if (o.geometry.type === 'SphereGeometry' && p.radius === 0.02) { o.geometry = KNEE_GEO; o.material = m; } });
  return tn;
}
function glasses(tn, round = true) {
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(round ? 0.072 : 0.06, 0.011, 6, 20), INK); r.position.set(s * 0.12, 0.012, 0.296); r.rotation.y = s * 0.38; tn.head.add(r); }
  const br = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.016), INK); br.position.set(0, 0.03, 0.312); tn.head.add(br);
}
function spike(tn) { const sp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 10), flat(0x9aa0a8)), 0.01); sp.position.y = 0.47; tn.head.add(sp); }
const ALL = [];
const add = tn => { scene.add(tn.root); ALL.push(tn); tn.root.visible = false; return tn; };
const SOLD = i => ({ shirt: [0x34508f, 0x3a5596, 0x2f4a86][i % 3], hair: [0x2b2118, 0x6b4a2a, 0xc98a3a, 0x23262d][i % 4], hat: { type: 'kepi', color: 0xc8302a }, mustache: i % 3 === 1, detail: ['buttons', 'belt'] });
const sold = Array.from({ length: 16 }, (_, i) => add(trousers(makeToon(SOLD(i)), 0xc8302a)));
const DRV = i => ({ shirt: [0x3a2f2a, 0x2f3540, 0x4a3a2a][i % 3], hair: [0xd8d8d8, 0xbdbdbd, 0xe6e6e6][i % 3], hat: { type: 'kepi', color: 0x22252c }, mustache: true, detail: ['collar', 'buttons'], trim: 0x6a5646 });
const drv = Array.from({ length: 6 }, (_, i) => add(trousers(makeToon(DRV(i)), 0x2b2b33)));
const gallieni = add(trousers(makeToon({ shirt: 0x1f2c4a, hair: 0xf0f0f0, hat: { type: 'kepi', color: 0xc8302a }, mustache: true, detail: ['buttons', 'belt', 'collar', 'badge'], trim: 0xd9a441 }), 0xc8302a));
glasses(gallieni, false);
const clerk = add(trousers(makeToon({ shirt: 0x2b2f3a, hair: 0x6b4a2a, hat: { type: 'top', color: 0x1e1428, band: 0x5a4a6a }, mustache: true, detail: ['collar', 'tie', 'buttons'] }), 0x3a3a44));
const historian = add(trousers(makeToon({ shirt: 0x7a5a3a, hair: 0xe0e0e0, detail: ['collar', 'tie', 'buttons'], trim: 0xf3ecd8 }), 0x4a4a52));
glasses(historian);
const GER = i => ({ shirt: 0x7d8471, hair: [0xc98a3a, 0x2b2118, 0x6b4a2a][i % 3], hat: { type: 'kepi', color: 0x5f6658 }, mustache: i % 2 === 0, detail: ['buttons', 'belt'] });
const ger = Array.from({ length: 4 }, (_, i) => { const t = add(trousers(makeToon(GER(i)), 0x6b7060)); spike(t); return t; });
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
/** Sienta a un personaje en el asiento i del taxi (de 3/4 hacia cámara). */
function seatToon(tn, tx, i, t, kk, extra = {}) {
  const p = seatPos(tx, i, V(0, 0, 0)), f = fwdFace(tx.root.rotation.y);
  P(tn, { x: p.x, y: p.y, z: p.z, face: lerp(f, 0, 0.55), crouch: 1, look: V(p.x + 0.4, p.y + 1.3, p.z + 3), squash: breathe(t, kk), ...extra }, t, kk);
  return p;
}
const heads = { a: V(0, 0, 0), b: V(0, 0, 0), drv: V(0, 0, 0), gal: V(0, 0, 0), clk: V(0, 0, 0), his: V(0, 0, 0), front: V(0, 0, 0) };

// ---------- partículas ----------
const GLYPHS = [];
const gl = (s, col, size) => { const m = k.glyph(s, col, size); GLYPHS.push(m); return m; };
const sparks = [0, 1, 2, 3, 4].map(() => gl('✦', '#fff1a8', 0.32));
const qMark = gl('?', '#ffd23a', 0.8), bang = gl('!', '#ffd23a', 0.55), xMark = gl('✗', '#ff5a4a', 1.0), okMark = gl('✓', '#59c36a', 0.6);
const notes = [0, 1, 2].map(() => gl('!', '#ffd23a', 0.4));
const COINS = Array.from({ length: 14 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 18), flat(0xffd23a)), 0.01); m.visible = false; scene.add(m); return m; });
const dust = k.puffs(5), dust2 = k.puffs(5), exhaust = k.puffs(4), exhaust2 = k.puffs(4);
const speedL = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// PARÍS (x = 0): calle de adoquines, fachadas, columna de afiches, la Torre Eiffel al fondo
// =====================================================================================
surface(scene, tex.cobble({ base: '#d8cfb6', line: '#a89c80' }, 16, 8), 46, 22, PX, 0.002, 2, true);
surface(scene, tex.tiles({ base: '#e8ddc4', line: '#c2b393', n: 4 }, 22, 1), 46, 2.0, PX, 0.004, -2.9, true);
k.plane(scene, INK, 46, 0.06, PX, 0.006, -1.9, true);
surface(scene, tex.grass({}, 10, 4), 30, 14, PX, 0.001, -11, true);
hills(scene, PX, -26, [[-8, 6, 0xa9d3a2], [6, 7, 0x97c88f], [0, 5, 0xb8dcae]]);
k.cloud(-4, 9.5, -22, 1.6); k.cloud(3.5, 11, -22, 1.3); k.cloud(7, 8.6, -22, 1.1); k.cloud(-8, 11.5, -22, 1.2);
k.birds([[PX, 6.2, 0], [PX, 7.0, 5], [PX, 5.6, 9]], -10);
const tower0 = makeTower(PX + 0.4, 0, -19, 2.5);
facade(scene, -9.5, -7.4, 3.4, -3.95, { seed: 1 }); facade(scene, -7.4, -5.3, 3.0, -3.95, { wall: '#e9c3a8', shutter: '#3f6ea8', seed: 2 });
facade(scene, -5.3, -3.2, 3.8, -3.95, { wall: '#f3e2bd', shutter: '#a8504a', awning: '#3f8f6b', seed: 3 }); facade(scene, -3.2, -1.3, 3.3, -3.95, { wall: '#e3cfe6', shutter: '#4f8f6b', awning: '#3f6ea8', seed: 4 });
facade(scene, 2.1, 4.1, 3.5, -3.95, { wall: '#f1dcb4', shutter: '#4f6fa8', seed: 5 }); facade(scene, 4.1, 6.2, 3.1, -3.95, { wall: '#e9c3a8', shutter: '#4f8f6b', awning: '#3f6ea8', seed: 6 });
facade(scene, 6.2, 8.3, 3.7, -3.95, { wall: '#f3e2bd', shutter: '#a8504a', seed: 7 });
for (const x of [-0.9, 1.7]) k.tree(PX + x, -5.5, { h: 2.6, leaf: 0x6dbb58 });
for (const x of [-0.2, 1.0]) k.tree(PX + x, -8.5, { h: 2.4, leaf: 0x5fae4d });
lamp(scene, PX - 2.6, -2.3); lamp(scene, PX + 3.4, -2.3);
{ // columna Morris (afiches)
  const g = new THREE.Group(); g.position.set(PX - 4.4, 0, -2.7); scene.add(g);
  const map = cvTex(512, 256, (gg, W, H) => { gg.fillStyle = '#3f6a4a'; gg.fillRect(0, 0, W, H);
    [['#ffd23a', 'CIRQUE'], ['#f3ecd8', 'THÉÂTRE'], ['#e8665c', 'OPÉRA'], ['#9fd0ea', 'CINÉMA']].forEach(([col, s], i) => { gg.fillStyle = col; gg.fillRect(12 + i * 125, 20, 110, 216); gg.fillStyle = '#1e1428'; gg.font = '800 22px Montserrat'; gg.textAlign = 'center'; gg.fillText(s, 67 + i * 125, 128); gg.strokeStyle = '#1e1428'; gg.lineWidth = 5; gg.strokeRect(12 + i * 125, 20, 110, 216); }); });
  const col = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.7, 24), new THREE.MeshLambertMaterial({ map })), 0.02); col.position.y = 1.0; col.castShadow = true; g.add(col);
  const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.16, 24), flat(0x3f6a4a)), 0.016); base.position.y = 0.08; g.add(base);
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 10, 0, PI * 2, 0, PI / 2), flat(0x3f6a4a)), 0.02); dome.position.y = 1.85; dome.scale.y = 0.6; g.add(dome);
  const fin = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(BRASS)), 0.01); fin.position.y = 2.15; g.add(fin);
}
k.walker({ toon: { shirt: 0x8a5a9a, hair: 0x2b2118, hat: { type: 'boater', color: 0xe8c56a, band: 0x7a4b2a } }, cx: PX, z: -2.75, speed: 0.6, off: 2, dir: 1, span: 16 });
k.walker({ toon: { shirt: 0x3f8f5a, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x4a3222 }, mustache: true, detail: ['collar'] }, cx: PX, z: -3.2, speed: 0.55, off: 9, dir: -1, span: 16 });
k.walker({ toon: { shirt: 0xe8665c, hair: 0xc8642a, detail: ['apron'], trim: 0xffffff }, cx: PX, z: -3.4, speed: 0.5, off: 4, dir: -1, span: 16 });

// =====================================================================================
// MAPA (x = 40): Francia desde arriba, la flecha alemana que baja hacia París
// =====================================================================================
const MW = 9, MH = 12;
const FRANCE = [[0.33, 0.12], [0.47, 0.17], [0.6, 0.2], [0.76, 0.28], [0.8, 0.44], [0.74, 0.6], [0.8, 0.76], [0.62, 0.84], [0.5, 0.8], [0.42, 0.87], [0.22, 0.86], [0.26, 0.66], [0.19, 0.47], [0.06, 0.37], [0.21, 0.31], [0.27, 0.22]];
const PARIS_UV = [0.42, 0.3], ARROW_UV = [0.6, 0.06];
function drawMap(g, W, H, { arrow = false, labels = true } = {}) {
  g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#7cbbe0'; g.lineWidth = 4; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc((i * 137) % W, (i * 211) % H, 16, 0.2 * PI, 0.8 * PI); g.stroke(); }
  const pathOf = (pts) => { g.beginPath(); pts.forEach(([u, v], i) => i ? g.lineTo(u * W, v * H) : g.moveTo(u * W, v * H)); g.closePath(); };
  g.fillStyle = '#b9b3a3'; pathOf([[0.47, 0.17], [0.44, 0.0], [1, 0], [1, 0.5], [0.8, 0.44], [0.76, 0.28], [0.6, 0.2]]); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.stroke();
  g.fillStyle = '#d7cfb8'; pathOf([[0.47, 0.17], [0.44, 0.06], [0.58, 0.05], [0.66, 0.12], [0.6, 0.2]]); g.fill(); g.stroke();
  g.fillStyle = '#9ad17a'; pathOf(FRANCE); g.fill(); g.stroke();
  g.strokeStyle = '#3f8fd0'; g.lineWidth = 9; g.beginPath(); g.moveTo(0.66 * W, 0.4 * H); g.quadraticCurveTo(0.55 * W, 0.33 * H, 0.43 * W, 0.305 * H); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(0.43 * W, 0.305 * H); g.quadraticCurveTo(0.33 * W, 0.26 * H, 0.27 * W, 0.22 * H); g.stroke();
  if (labels) {
    g.font = `800 ${Math.round(W * 0.045)}px Montserrat`; g.textAlign = 'center'; g.fillStyle = '#1e1428';
    g.fillText('ALEMANIA', 0.86 * W, 0.16 * H); g.fillText('FRANCIA', 0.46 * W, 0.62 * H);
    g.font = `800 ${Math.round(W * 0.03)}px Montserrat`; g.fillStyle = '#2f6fb0'; g.fillText('MARNE', 0.58 * W, 0.4 * H); g.fillStyle = '#5a5248'; g.fillText('BÉLGICA', 0.54 * W, 0.12 * H);
  }
  g.fillStyle = '#d63c3c'; g.beginPath(); g.arc(PARIS_UV[0] * W, PARIS_UV[1] * H, W * 0.016, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.stroke();
  if (arrow) { g.strokeStyle = '#4a4f5d'; g.lineWidth = W * 0.035; g.lineCap = 'round'; g.beginPath(); g.moveTo(0.62 * W, 0.06 * H); g.lineTo(0.47 * W, 0.26 * H); g.stroke();
    g.fillStyle = '#4a4f5d'; g.beginPath(); g.moveTo(0.43 * W, 0.29 * H); g.lineTo(0.43 * W + W * 0.075, 0.25 * H); g.lineTo(0.44 * W + W * 0.01, 0.22 * H); g.fill(); }
  g.strokeStyle = '#d9a441'; g.lineWidth = W * 0.025; g.strokeRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
}
surface(scene, tex.planks({ base: '#9a6638', line: '#6b4424' }, 6, 4), 30, 30, MX, 0, 0, true);
{ const m = picture(scene, MW, MH, MX, 0.012, 0, (g, W, H) => drawMap(g, W, H), 1024); m.rotation.x = -PI / 2; }
const mapW = (u, v, y = 0.03) => V(MX + (u - 0.5) * MW, y, (v - 0.5) * MH);
const P_PARIS = mapW(...PARIS_UV), P_ARROW = mapW(...ARROW_UV);
// flecha (cuerpo que crece + punta)
const arrowG = new THREE.Group(); arrowG.position.copy(P_ARROW).setY(0.04); scene.add(arrowG);
const ARROW_LEN = P_ARROW.distanceTo(P_PARIS) - 0.5;
arrowG.rotation.y = Math.atan2(-(P_PARIS.z - P_ARROW.z), P_PARIS.x - P_ARROW.x);
const shaftG = new THREE.Group(); arrowG.add(shaftG); const headG = new THREE.Group(); arrowG.add(headG);
{ const sh = k.poly(shaftG, [[0, -0.22], [1, -0.22], [1, 0.22], [0, 0.22]], 0x4a4f5d, 0.06); sh.rotation.x = -PI / 2;
  const hd = k.poly(headG, [[0, -0.55], [0.75, 0], [0, 0.55]], 0x4a4f5d, 0.07); hd.rotation.x = -PI / 2; }
const miniEiffel = makeTower(P_PARIS.x, 0.02, P_PARIS.z - 0.1, 0.17);
const miniFlag = makeFlag(scene, drawFR, 0.36, 0.24, P_PARIS.x + 0.35, 0.02, P_PARIS.z + 0.05, 0.75);
const minis = [];
for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.scale.setScalar(0.3); scene.add(g); const t = trousers(makeToon(GER(i)), 0x6b7060); spike(t); g.add(t.root); minis.push({ g, t }); }
// compás y chinches
picture(scene, 1.2, 1.2, MX + 3.3, 0.015, 4.6, (g, W) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, W, W); g.fillStyle = '#f3ecd8'; g.beginPath(); g.arc(W / 2, W / 2, W * 0.45, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#d63c3c'; g.beginPath(); g.moveTo(W / 2, W * 0.1); g.lineTo(W * 0.58, W / 2); g.lineTo(W * 0.42, W / 2); g.fill(); g.fillStyle = '#1e1428'; g.beginPath(); g.moveTo(W / 2, W * 0.9); g.lineTo(W * 0.58, W / 2); g.lineTo(W * 0.42, W / 2); g.fill();
  g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillText('N', W / 2, W * 0.1 + 4); }).rotation.x = -PI / 2;

// =====================================================================================
// DESPACHO (x = 80): Gallieni, el mapa en la pared, el afiche del tren, la ventana con la torre
// =====================================================================================
surface(scene, tex.stripes({ a: '#e9d9b0', b: '#dcc58f', dot: '#c9a35a' }, 20, 5.5), 44, 12, OX, 6, -2.2);
surface(scene, tex.planks({ base: '#7a3f2a', line: '#4f2618' }, 40, 1), 44, 1.0, OX, 0.5, -2.19); k.plane(scene, INK, 44, 0.07, OX, 1.02, -2.18);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527' }, 12, 8), 44, 30, OX, 0.001, 0, true);
{ const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), new THREE.MeshLambertMaterial({ color: 0x2f4a8a })); rug.rotation.x = -PI / 2; rug.position.set(OX, 0.004, 0.4); rug.receiveShadow = true; scene.add(rug);
  const rb = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.1), new THREE.MeshLambertMaterial({ color: 0x3f5ea0 })); rb.rotation.x = -PI / 2; rb.position.set(OX, 0.006, 0.4); rb.receiveShadow = true; scene.add(rb); }
const WMAP = { x: OX + 1.55, y: 2.05, w: 1.3, h: 1.7 };
picture(scene, WMAP.w, WMAP.h, WMAP.x, WMAP.y, -2.17, (g, W, H) => drawMap(g, W, H, { arrow: true, labels: false }), 512);
picture(scene, 0.95, 1.2, OX - 1.55, 2.1, -2.17, (g, W, H) => {
  g.fillStyle = '#f3e2bd'; g.fillRect(0, 0, W, H); g.fillStyle = '#9fd0ea'; g.fillRect(16, 16, W - 32, H * 0.62);
  g.fillStyle = '#1e1428'; g.fillRect(W * 0.18, H * 0.38, W * 0.5, H * 0.16); g.fillRect(W * 0.58, H * 0.28, W * 0.18, H * 0.26); g.fillRect(W * 0.26, H * 0.28, W * 0.07, H * 0.1);
  g.fillStyle = '#d63c3c'; g.fillRect(W * 0.14, H * 0.5, W * 0.07, H * 0.05);
  for (const x of [0.28, 0.45, 0.65]) { g.beginPath(); g.arc(W * x, H * 0.58, W * 0.06, 0, 7); g.fillStyle = '#d63c3c'; g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.stroke(); }
  g.fillStyle = '#f0f0f4'; for (const [x, y, r] of [[0.3, 0.22, 0.05], [0.38, 0.15, 0.07], [0.48, 0.09, 0.08]]) { g.beginPath(); g.arc(W * x, H * y, W * r, 0, 7); g.fill(); }
  g.fillStyle = '#1e1428'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.fillText('CHEMINS', W / 2, H * 0.76); g.fillText('DE FER', W / 2, H * 0.86);
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
}, 384);
picture(scene, 1.0, 1.5, OX - 3.0, 2.25, -2.17, (g, W, H) => {
  g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(W * 0.3, H * 0.2, W * 0.2, H * 0.05, 0, 0, 7); g.fill();
  g.fillStyle = '#e9c3a8'; g.fillRect(0, H * 0.72, W, H * 0.28); g.fillStyle = '#f3e2bd'; g.fillRect(W * 0.55, H * 0.66, W * 0.45, H * 0.34);
  g.fillStyle = '#7a6656'; g.beginPath(); g.moveTo(W * 0.3, H * 0.72); g.lineTo(W * 0.47, H * 0.25); g.lineTo(W * 0.49, H * 0.14); g.lineTo(W * 0.51, H * 0.25); g.lineTo(W * 0.68, H * 0.72); g.lineTo(W * 0.6, H * 0.72); g.quadraticCurveTo(W * 0.5, H * 0.56, W * 0.4, H * 0.72); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H * 0.5); g.lineTo(W, H * 0.5); g.stroke();
  g.fillStyle = '#a83246'; for (const s of [0, 1]) { g.beginPath(); g.moveTo(s ? W : 0, 0); g.lineTo(s ? W * 0.72 : W * 0.28, 0); g.quadraticCurveTo(s ? W * 0.8 : W * 0.2, H * 0.5, s ? W * 0.92 : W * 0.08, H); g.lineTo(s ? W : 0, H); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
}, 384);
painting(scene, 0.7, 0.55, OX + 3.0, 2.3, -2.17, 3);
makeFlag(scene, drawFR, 0.7, 0.46, OX - 0.95, 0, -1.6, 2.6);
const desk = new THREE.Group(); scene.add(desk);
block(desk, 0x6b3a22, OX - 0.95, OX + 0.75, 0, 0.76, 0.78, 0.18); block(desk, 0x8a4f2e, OX - 1.0, OX + 0.8, 0.76, 0.84, 0.82, 0.14);
picture(scene, 1.6, 0.5, OX - 0.1, 0.4, 0.785, (g, W, H) => { g.fillStyle = '#6b3a22'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 8; g.strokeRect(14, 14, W / 2 - 22, H - 28); g.strokeRect(W / 2 + 8, 14, W / 2 - 22, H - 28); });
{ const blot = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshLambertMaterial({ color: 0x3f7a4a })); blot.rotation.x = -PI / 2; blot.position.set(OX - 0.1, 0.845, 0.48); blot.receiveShadow = true; scene.add(blot); }
const phone = new THREE.Group(); phone.position.set(OX - 0.82, 0.84, 0.36); scene.add(phone);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.04, 14), flat(0x1e1428)), 0.008); b.position.y = 0.02; phone.add(b);
  const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.32, 10), flat(0x1e1428)), 0.008); st.position.y = 0.2; phone.add(st);
  const mo = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.06, 12, 1, true), flat(0x1e1428, { side: THREE.DoubleSide })), 0.006); mo.position.set(0, 0.37, 0.03); mo.rotation.x = -PI / 2 - 0.4; phone.add(mo);
  const hook = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 10), flat(0x1e1428)), 0.006); hook.position.set(0.07, 0.28, 0); phone.add(hook); }
const paper = k.sign('RÉQUISITION', 0.5, 0.3, { bg: '#f6efd9' }); paper.position.set(OX - 0.15, 0.85, 0.36); paper.rotation.x = -PI / 2 + 0.35; scene.add(paper);
const seal = k.sign('TAXIS', 0.22, 0.09, { bg: '#d63c3c', fg: '#ffffff' }); seal.position.set(0.1, -0.08, 0.004); seal.rotation.z = 0.15; paper.add(seal);
const stamp = new THREE.Group(); scene.add(stamp);
block(stamp, 0xd63c3c, -0.06, 0.06, 0, 0.06, 0.06, -0.06, 0.012); block(stamp, 0x6b3a22, -0.024, 0.024, 0.06, 0.2, 0.024, -0.024, 0.012);
{ const knob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), flat(0x6b3a22)), 0.01); knob.position.y = 0.22; stamp.add(knob); }
const inkpot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 12), flat(0x23262d)), 0.01); inkpot.position.set(OX - 0.55, 0.88, 0.62); scene.add(inkpot);
// la cuenta del Tesoro (segunda visita al despacho)
const bill = picture(scene, 1.05, 1.25, OX + 0.4, 1.45, 0.05, (g, W, H) => {
  g.fillStyle = '#f6efd9'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
  g.strokeStyle = '#d9a441'; g.lineWidth = 6; g.strokeRect(26, 26, W - 52, H - 52);
  g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.font = '800 46px Montserrat'; g.fillText('TRÉSOR', W / 2, 100); g.fillText('PUBLIC', W / 2, 150);
  g.font = '600 30px Montserrat'; g.fillText('Taxis de la Marne', W / 2, 215); g.fillText('sept. 1914', W / 2, 255);
  g.fillStyle = '#c9bfa6'; for (let i = 0; i < 5; i++) g.fillRect(70, 290 + i * 34, W - 140, 12);
  g.fillStyle = '#1e1428'; g.font = '800 38px Montserrat'; g.fillText('TOTAL', W / 2, 500); g.font = '800 64px Montserrat'; g.fillStyle = '#c8302a'; g.fillText('70.000 F', W / 2, 570);
}, 512);
const paid = k.sign('PAYÉ', 0.5, 0.2, { bg: '#ffffff', fg: '#d63c3c' }); paid.position.set(OX + 0.68, 1.42, 0.07); paid.rotation.z = 0.25; scene.add(paid);

// =====================================================================================
// INVÁLIDOS (x = 120, de noche): la explanada, la cúpula dorada, filas de taxis
// =====================================================================================
surface(scene, tex.cobble({ base: '#b9b2a0', line: '#8f887a', rows: 9, cols: 7 }, 18, 10), 40, 24, IX, 0.002, 1, true);
for (const s of [-1, 1]) surface(scene, tex.grass({ base: '#4f8a4a', blade: '#3f7a3f', light: '#5f9a55' }, 4, 6), 6, 16, IX + s * 7.5, 0.004, -4, true);
const dome = new THREE.Group(); dome.position.set(IX - 0.2, 0, -14); scene.add(dome);
{ const STONE = 0xd9ccb0, STONE_D = 0xbfb294;
  block(dome, STONE, -6, 6, 0, 2.6, 1.2, -1.5, 0.03);
  block(dome, STONE_D, -6.1, 6.1, 2.6, 2.85, 1.3, -1.6, 0.025);
  block(dome, STONE, -2.4, 2.4, 2.85, 4.6, 1.0, -1.4, 0.03);
  k.poly(dome, [[-2.6, 4.6], [0, 5.8], [2.6, 4.6]], STONE_D, 0.05).position.z = 1.02;
  for (let i = -5; i <= 5; i++) { const col = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 2.1, 12), flat(0xe8dcc0)), 0.016); col.position.set(i * 0.5, 1.15 + 0, 1.32); if (Math.abs(i) <= 4) dome.add(col); }
  const drum = outlined(new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.9, 32), flat(STONE)), 0.03); drum.position.set(0, 6.4, -0.4); dome.add(drum);
  for (let i = 0; i < 12; i++) { const a = -PI / 2 + (i - 5.5) * 0.24, col = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.7, 10), flat(0xe8dcc0)), 0.012); col.position.set(1.98 * Math.cos(a + PI), 6.4, -0.4 - 1.98 * Math.sin(a + PI)); dome.add(col); }
  const cup = outlined(new THREE.Mesh(new THREE.SphereGeometry(1.8, 32, 16, 0, PI * 2, 0, PI / 2), flat(0xd9a441)), 0.035); cup.position.set(0, 7.35, -0.4); cup.scale.y = 1.25; dome.add(cup);
  for (let i = 0; i < 10; i++) { const a = i * PI / 5 + PI / 10; const rib = new THREE.Mesh(new THREE.TorusGeometry(1.81, 0.025, 6, 20, PI / 2), basic(0x1e1428)); rib.rotation.y = a; rib.scale.y = 1.25; rib.position.set(0, 7.35, -0.4); dome.add(rib); }
  const lan = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.7, 14), flat(0xd9a441)), 0.016); lan.position.set(0, 9.95, -0.4); dome.add(lan);
  const sp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.2, 12), flat(0xd9a441)), 0.014); sp.position.set(0, 10.9, -0.4); dome.add(sp);
  const ball = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), flat(0xffe14a)), 0.01); ball.position.set(0, 11.55, -0.4); dome.add(ball);
  for (const [x, y] of [[-4.6, 1.3], [-3.5, 1.3], [3.5, 1.3], [4.6, 1.3], [-1.4, 3.6], [1.4, 3.6], [0, 3.6]]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.8), basic(0xffd97a)); w.position.set(x, y, 1.23); dome.add(w); const wh = halo(dome, 0xffe39a, 0.6, 0.18); wh.position.set(x, y, 1.3); }
}
for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.tree(IX + s * (5.2 + (i % 2) * 0.5), -2.5 - i * 1.6, { h: 2.6, leaf: 0x2f6a45 });
const invLamps = [];
for (const [x, z] of [[-3.2, -0.2], [3.4, -0.2], [-3.6, -4.2], [3.8, -4.2]]) { lamp(scene, IX + x, z); const h = halo(scene, 0xffe39a, 0.55, 0.35); h.position.set(IX + x, 2.48, z + 0.1); invLamps.push(h); }
// muchas filas de taxis a lo lejos (dibujadas), para que se note que son cientos
const farRows = picture(scene, 18, 1.4, IX, 0.7, -8.6, (g, W, H) => {
  g.clearRect(0, 0, W, H);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 26; i++) {
    const x = 20 + i * (W - 40) / 26 + (j ? 20 : 0), y = j ? H * 0.12 : H * 0.48, w = (W - 40) / 26 * 0.82, h = H * 0.4;
    g.fillStyle = '#7a2a2a'; g.fillRect(x, y + h * 0.35, w, h * 0.45); g.fillStyle = '#1e1428'; g.fillRect(x + w * 0.05, y, w * 0.6, h * 0.38);
    g.beginPath(); g.arc(x + w * 0.22, y + h * 0.85, h * 0.14, 0, 7); g.arc(x + w * 0.8, y + h * 0.85, h * 0.14, 0, 7); g.fill();
    g.fillStyle = '#ff5a3a'; g.beginPath(); g.arc(x + w * 0.98, y + h * 0.55, h * 0.07, 0, 7); g.fill(); g.fillStyle = '#ffd860'; g.beginPath(); g.arc(x + w * 0.05, y + h * 0.4, h * 0.06, 0, 7); g.fill();
  }
}, 2048);
const stars = [];
function starField(cx, n, seed) { for (let i = 0; i < n; i++) { const a = (i * 97 + seed * 13) % 100 / 100, b = (i * 61 + seed * 29) % 100 / 100; const m = new THREE.Mesh(new THREE.CircleGeometry(0.05 + 0.04 * ((i * 7) % 3), 6), basic(0xfff6d0)); m.position.set(cx - 16 + 32 * a, 5 + 12 * b, -26); scene.add(m); stars.push(m); } }
starField(IX, 60, 1); starField(RX, 60, 2);
function moon(x, y, z, r) { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(new THREE.Mesh(new THREE.CircleGeometry(r, 32), basic(0xfff4c8))); for (const [dx, dy, rr] of [[-0.3, 0.2, 0.16], [0.25, -0.1, 0.22], [0.1, 0.38, 0.1]]) { const cr = new THREE.Mesh(new THREE.CircleGeometry(rr * r, 16), basic(0xe9dca8)); cr.position.set(dx * r, dy * r, 0.01); g.add(cr); }
  const h = halo(g, 0xfff4c8, r * 1.8, 0.15); h.position.z = -0.02; return g; }
moon(IX - 6, 13, -25, 1.3); moon(RX + 5, 11, -25, 1.4);
// la nube de pensamiento del chofer: los jóvenes ya están en la guerra
const thought = picture(scene, 1.0, 0.8, 0, 0, 0, (g, W, H) => {
  g.clearRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.strokeStyle = '#1e1428'; g.lineWidth = 8;
  for (const [x, y, r] of [[0.3, 0.42, 0.22], [0.52, 0.34, 0.26], [0.72, 0.44, 0.2], [0.5, 0.58, 0.24]]) { g.beginPath(); g.arc(W * x, H * y, W * r, 0, 7); g.fill(); g.stroke(); }
  for (const [x, y, r] of [[0.3, 0.42, 0.22], [0.52, 0.34, 0.26], [0.72, 0.44, 0.2], [0.5, 0.58, 0.24]]) { g.beginPath(); g.arc(W * x, H * y, W * r - 6, 0, 7); g.fill(); }
  for (const [x, y, r] of [[0.16, 0.86, 0.05], [0.26, 0.76, 0.035]]) { g.beginPath(); g.arc(W * x, H * y, W * r, 0, 7); g.fill(); g.stroke(); }
  for (const [x, s] of [[0.4, 1], [0.62, 0.9]]) {                   // dos jóvenes con quepí
    const cx = W * x, cy = H * 0.47, r = W * 0.075 * s;
    g.fillStyle = '#34508f'; g.beginPath(); g.ellipse(cx, cy + r * 1.7, r * 0.9, r * 0.7, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#f6d2ae'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#c8302a'; g.fillRect(cx - r * 0.8, cy - r * 1.35, r * 1.6, r * 0.7); g.strokeRect(cx - r * 0.8, cy - r * 1.35, r * 1.6, r * 0.7);
    g.fillStyle = '#1e1428'; g.beginPath(); g.arc(cx - r * 0.35, cy, r * 0.12, 0, 7); g.arc(cx + r * 0.35, cy, r * 0.12, 0, 7); g.fill();
    g.beginPath(); g.arc(cx, cy + r * 0.3, r * 0.35, 0.15 * PI, 0.85 * PI); g.stroke();
  }
}, 512);
thought.material.depthTest = false; thought.renderOrder = 9;

// =====================================================================================
// RUTA (x = 160, de noche): campo, álamos y mojones que pasan; la caravana queda en cuadro
// =====================================================================================
surface(scene, tex.grass({ base: '#3f6a45', blade: '#2f5a3a', light: '#4f7a4f' }, 12, 6), 60, 30, RX, 0.001, -4, true);
const roadMap = tex.cobble({ base: '#8f8778', line: '#6a6256', rows: 4, cols: 3 }, 30, 1.5);
surface(scene, roadMap, 60, 2.6, RX, 0.003, 0, true);
for (const z of [-1.32, 1.32]) k.plane(scene, 0x5a5246, 60, 0.08, RX, 0.005, z, true);
hills(scene, RX, -24, [[-10, 6, 0x24304f], [2, 7, 0x2b3a5a], [12, 5, 0x24304f]]);
const roadside = [];
for (let i = 0; i < 14; i++) { const tr = k.tree(RX, i % 2 ? -3.6 : -2.3, { h: i % 2 ? 2.5 : 2.9, leaf: i % 3 ? 0x2f5f45 : 0x386b4c }); tr.userData.u = i * 2.3; tr.userData.zz = tr.position.z; roadside.push(tr); }
for (let i = 0; i < 6; i++) {                                      // mojones blancos con tapa roja
  const g = new THREE.Group(); scene.add(g); g.userData.u = i * 5.4 + 1.2;
  block(g, 0xe8e2d0, -0.12, 0.12, 0, 0.42, 0.08, -0.08, 0.012);
  const cap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 12, 1, false, 0, PI), flat(0xc8302a)), 0.01); cap.rotation.x = PI / 2; cap.rotation.z = PI / 2; cap.position.y = 0.42; g.add(cap);
  g.position.z = 1.6; roadside.push(g);
}
const fieldStuff = [];
for (let i = 0; i < 5; i++) { const g = new THREE.Group(); scene.add(g); g.userData.u = i * 6.4; g.position.z = -6.5;
  const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 0.7, 14), flat(0x9a8a4a)), 0.016); h.position.y = 0.35; g.add(h);
  const tp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.5, 14), flat(0xa89a5a)), 0.016); tp.position.y = 0.95; g.add(tp); fieldStuff.push(g); }
const ROAD_V = 3.2, ROAD_SPAN = 32;

// =====================================================================================
// FRENTE (x = 200, amanecer): campo, humo lejano, el terraplén del tren
// =====================================================================================
surface(scene, tex.grass({ base: '#8fbf5f', blade: '#78a84a', light: '#a8d070' }, 14, 8), 60, 30, FX, 0.001, -3, true);
for (let i = 0; i < 9; i++) { const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 8), flat(0xe0c070)), 0.01); st.position.set(FX - 4.5 + i * 1.1, 0.25, 2.2 + (i % 2) * 0.3); scene.add(st); }
hills(scene, FX, -24, [[-9, 7, 0xb59a8a], [4, 8, 0xa9907f], [13, 6, 0xb8a090]]);
picture(scene, 9, 2.2, FX + 1, 1.1, -16, (g, W, H) => {                      // pueblo lejano con campanario
  g.clearRect(0, 0, W, H); g.fillStyle = '#9a8478';
  for (const [x, w, h] of [[0.1, 0.08, 0.35], [0.2, 0.1, 0.45], [0.33, 0.07, 0.3], [0.6, 0.09, 0.4], [0.72, 0.12, 0.33], [0.86, 0.08, 0.38]]) { g.fillRect(W * x, H * (1 - h), W * w, H * h); g.beginPath(); g.moveTo(W * x - 6, H * (1 - h)); g.lineTo(W * (x + w / 2), H * (1 - h - 0.12)); g.lineTo(W * (x + w) + 6, H * (1 - h)); g.fill(); }
  g.fillRect(W * 0.47, H * 0.3, W * 0.05, H * 0.7); g.beginPath(); g.moveTo(W * 0.46, H * 0.3); g.lineTo(W * 0.495, H * 0.02); g.lineTo(W * 0.53, H * 0.3); g.fill();
}, 1024);
for (const [x, z, h] of [[-5.5, -5.5, 3.2], [-4.4, -6.2, 2.8], [5.2, -5.8, 3.0], [6.4, -6.5, 2.6], [-7.0, -2.5, 2.9], [7.6, -2.0, 3.1]]) k.tree(FX + x, z, { h, leaf: 0x5f9a4a, pine: true });
for (const [x, z] of [[-3.6, -1.6], [4.4, -1.2], [-6.2, 0.3]]) { const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.75, 14), flat(0xe0c070)), 0.016); h.position.set(FX + x, 0.37, z); scene.add(h); const tp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.5, 14), flat(0xe8cc80)), 0.016); tp.position.set(FX + x, 1.0, z); scene.add(tp); }
k.cloud(FX - 3, 8.5, -20, 1.3); k.cloud(FX + 3, 9.6, -20, 1.0); k.cloud(FX + 6.5, 8, -20, 1.2);
k.birds([[FX, 5.2, 0], [FX, 6.0, 7]], -9);
// terraplén y vías
const RAIL_Z = -4.2;
block(scene, 0xa89070, FX - 30, FX + 30, 0, 0.3, RAIL_Z + 1.0, RAIL_Z - 1.0, 0.02);
for (const dz of [-0.36, 0.36]) block(scene, 0x5a5f6a, FX - 30, FX + 30, 0.3, 0.36, RAIL_Z + dz + 0.03, RAIL_Z + dz - 0.03, 0.008);
for (let i = -40; i <= 40; i++) block(scene, 0x6b4424, FX + i * 0.7 - 0.1, FX + i * 0.7 + 0.1, 0.3, 0.33, RAIL_Z + 0.55, RAIL_Z - 0.55, 0.006);
const smoke = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x9a9aa6 : 0xb5b5be, transparent: true })); scene.add(m); return m; });
// el tren (locomotora + vagones llenos de soldados)
const train = new THREE.Group(); scene.add(train); const trainWheels = [];
{ const L = new THREE.Group(); train.add(L);
  const boiler = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.0, 20), flat(0x23262d)), 0.022); boiler.rotation.z = PI / 2; boiler.position.set(0.9, 1.15, 0); L.add(boiler);
  for (const x of [0.4, 1.3]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.425, 0.03, 6, 20), flat(BRASS)); b.rotation.y = PI / 2; b.position.set(x, 1.15, 0); L.add(b); }
  const ch = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.55, 12), flat(0x23262d)), 0.016); ch.position.set(1.6, 1.8, 0); L.add(ch);
  const dm = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), flat(BRASS)), 0.014); dm.position.set(1.0, 1.62, 0); L.add(dm);
  block(L, 0x23262d, -0.4, 0.3, 0.7, 2.0, 0.5, -0.5, 0.022); block(L, 0x8f2228, -0.5, 0.4, 2.0, 2.1, 0.55, -0.55, 0.018);
  picture(L, 0.4, 0.4, -0.05, 1.5, 0.505, (g, W) => { g.fillStyle = '#ffd97a'; g.fillRect(0, 0, W, W); g.strokeStyle = '#1e1428'; g.lineWidth = 16; g.strokeRect(0, 0, W, W); });
  block(L, 0x23262d, -0.5, 2.0, 0.42, 0.7, 0.45, -0.45, 0.016); block(L, 0xc8302a, 1.95, 2.05, 0.4, 0.62, 0.5, -0.5, 0.014);
  const cow = k.poly(L, [[1.9, 0.42], [2.35, 0.1], [1.9, 0.1]], 0x8f2228, 0.03); cow.position.z = 0.46;
  for (const x of [0.0, 0.75, 1.5]) { const w = k.wheel(L, x, 0.34, 0.47, 0.3); w.children[1].material = basic(0xc8302a); trainWheels.push(w); }
  const cars = 5;
  for (let i = 0; i < cars; i++) { const x0 = -0.8 - (i + 1) * 3.0 + 0.2, x1 = x0 + 2.8, g = new THREE.Group(); train.add(g);
    block(g, 0x3f6a4a, x0, x1, 0.5, 1.9, 0.52, -0.52, 0.022); block(g, 0x2f4f3a, x0 - 0.05, x1 + 0.05, 1.9, 2.02, 0.58, -0.58, 0.018);
    picture(g, 2.6, 0.62, (x0 + x1) / 2, 1.42, 0.525, (gg, W, H) => {
      gg.fillStyle = '#3f6a4a'; gg.fillRect(0, 0, W, H);
      for (let j = 0; j < 4; j++) { const wx = 12 + j * (W - 24) / 4, ww = (W - 24) / 4 - 16; gg.fillStyle = '#f3e2bd'; gg.fillRect(wx, 8, ww, H - 16);
        for (let q = 0; q < 3; q++) { const hx = wx + ww * (0.2 + q * 0.3), hy = H * 0.62, r = H * 0.2; gg.fillStyle = '#34508f'; gg.fillRect(hx - r, hy + r * 0.6, r * 2, H); gg.fillStyle = '#f6d2ae'; gg.beginPath(); gg.arc(hx, hy, r, 0, 7); gg.fill();
          gg.strokeStyle = '#1e1428'; gg.lineWidth = 3; gg.stroke(); gg.fillStyle = '#c8302a'; gg.fillRect(hx - r * 0.8, hy - r * 1.45, r * 1.6, r * 0.7); gg.strokeRect(hx - r * 0.8, hy - r * 1.45, r * 1.6, r * 0.7);
          gg.fillStyle = '#1e1428'; gg.beginPath(); gg.arc(hx - r * 0.35, hy, r * 0.14, 0, 7); gg.arc(hx + r * 0.35, hy, r * 0.14, 0, 7); gg.fill(); }
        gg.strokeStyle = '#1e1428'; gg.lineWidth = 6; gg.strokeRect(wx, 8, ww, H - 16); }
    }, 1024);
    for (const x of [x0 + 0.5, x1 - 0.5]) trainWheels.push(k.wheel(g, x, 0.36, 0.53, 0.26));
    block(g, 0x23262d, x1, x1 + 0.25, 0.7, 0.8, 0.1, -0.1, 0.008); }
}
const trainSmoke = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: 0xf0f0f4, transparent: true })); scene.add(m); return m; });

// =====================================================================================
// MUSEO (x = 240): la balanza del historiador y el taxi sobre el pedestal
// =====================================================================================
surface(scene, tex.stripes({ a: '#8f2f3f', b: '#7f2635', dot: '#b5404f' }, 20, 5.5), 44, 12, UX, 6, -3.2);
surface(scene, tex.planks({ base: '#4f2618', line: '#2f160e' }, 40, 1), 44, 1.0, UX, 0.5, -3.19); k.plane(scene, INK, 44, 0.07, UX, 1.02, -3.18);
surface(scene, tex.tiles({ base: '#efe7d6', line: '#b9ab8f', n: 4 }, 14, 10), 44, 30, UX, 0.001, 0, true);
for (const x of [-3.6, 0.2, 4.6]) { block(scene, 0xd9a441, UX + x - 0.14, UX + x + 0.14, 0, 4.2, -2.95, -3.15, 0.016); block(scene, 0xb5862f, UX + x - 0.2, UX + x + 0.2, 0, 0.2, -2.9, -3.18, 0.014); }
painting(scene, 0.9, 0.7, UX - 1.7, 2.6, -3.17, 1); painting(scene, 0.8, 1.0, UX + 3.0, 2.5, -3.17, 2);
makeFlag(scene, drawFR, 0.7, 0.46, UX + 5.4, 0, -2.4, 2.6);
const PED = { x: UX + 1.6, z: -0.6, h: 0.42 };
block(scene, 0x3a2f45, PED.x - 1.95, PED.x + 1.95, 0, PED.h, PED.z + 1.0, PED.z - 1.0, 0.025);
block(scene, 0x4a3f55, PED.x - 2.0, PED.x + 2.0, PED.h - 0.06, PED.h, PED.z + 1.05, PED.z - 1.05, 0.016);
{ const pl = k.sign('TAXI DE LA MARNE · 1914', 1.6, 0.2, { bg: '#d9a441' }); pl.position.set(PED.x, 0.22, PED.z + 1.01); scene.add(pl); }
for (const x of [-1.9, -0.6, 0.7, 2.0]) { const g = new THREE.Group(); g.position.set(PED.x + x * 1.05, 0, PED.z + 1.65); scene.add(g);
  const pst = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 10), flat(BRASS)), 0.01); pst.position.y = 0.42; g.add(pst);
  const bs = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.05, 14), flat(BRASS)), 0.01); bs.position.y = 0.025; g.add(bs);
  const kb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(BRASS)), 0.01); kb.position.y = 0.88; g.add(kb); }
const ropes = [];
for (let i = 0; i < 3; i++) { const x0 = PED.x + [-1.9, -0.6, 0.7][i] * 1.05, x1 = PED.x + [-0.6, 0.7, 2.0][i] * 1.05; const pts = []; for (let j = 0; j <= 12; j++) { const u = j / 12; pts.push(V(lerp(x0, x1, u), 0.82 - 0.16 * Math.sin(PI * u), PED.z + 1.65)); }
  scene.add(outlined(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.022, 6), flat(0xc8302a)), 0.008)); }
const beams = [];
for (const dx of [-1.2, 1.2]) { const geo = new THREE.ConeGeometry(1.0, 4.2, 24, 1, true); geo.translate(0, -2.1, 0); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); m.position.set(PED.x + dx, 4.6, PED.z + 0.2); m.rotation.z = -dx * 0.12; scene.add(m); beams.push(m); }
// balanza
const scale = new THREE.Group(); scale.position.set(UX - 0.2, 0, 0.35); scene.add(scale);
block(scale, 0x6b3a22, -0.45, 0.45, 0, 0.72, 0.3, -0.3, 0.016); block(scale, 0x8a4f2e, -0.5, 0.5, 0.72, 0.78, 0.33, -0.33, 0.012);
{ const post = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.8, 10), flat(BRASS)), 0.01); post.position.y = 1.18; scale.add(post); }
const beamG = new THREE.Group(); beamG.position.y = 1.58; scale.add(beamG);
block(beamG, BRASS, -0.5, 0.5, -0.025, 0.025, 0.025, -0.025, 0.01);
{ const kb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(BRASS)), 0.01); beamG.add(kb); }
const pans = [-1, 1].map(s => { const g = new THREE.Group(); g.position.x = s * 0.47; beamG.add(g);
  for (const dz of [-0.08, 0.08]) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.32, 4), INK); ch.position.set(0, -0.16, dz); g.add(ch); }
  const pan = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.05, 18), flat(BRASS)), 0.01); pan.position.y = -0.33; g.add(pan);
  const lb = k.sign(s < 0 ? 'SIMBÓLICO' : 'DECISIVO', 0.44, 0.12, { bg: s < 0 ? '#ffd23a' : '#f3ecd8' }); lb.position.set(0, -0.48, 0.1); g.add(lb);
  return g; });
{ const heavy = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), flat(0xc8302a)), 0.012); heavy.scale.y = 0.85; heavy.position.y = -0.2; pans[0].add(heavy); }
const feather = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.2, 6), flat(0xf3ecd8)), 0.006); feather.rotation.z = 1.3; feather.position.y = -0.29; pans[1].add(feather);
k.walker({ toon: { shirt: 0x8a5a9a, hair: 0x2b2118, hat: { type: 'boater', color: 0xe8c56a, band: 0x7a4b2a } }, cx: UX + 1, z: -2.75, speed: 0.45, off: 1, dir: 1, span: 10 });
k.walker({ toon: { shirt: 0x3f8f5a, hair: 0xc8642a, detail: ['collar', 'tie'] }, cx: UX + 1, z: -2.9, speed: 0.4, off: 6, dir: -1, span: 10 });

// =====================================================================================
// INSERTO (x = 280): el taxímetro en primer plano, con los números corriendo
// =====================================================================================
surface(scene, tex.planks({ base: '#7a3f2a', line: '#4f2618' }, 8, 6), 10, 10, KX, 1.4, -0.12);
block(scene, 0xd9a441, KX - 0.62, KX + 0.62, 0.62, 2.18, 0.09, -0.07, 0.025);
const bigMeter = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.4), new THREE.MeshBasicMaterial({ map: hero.meter.t })); bigMeter.position.set(KX, 1.4, 0.1); scene.add(bigMeter);
for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const sc = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x8a8f99)), 0.008); sc.position.set(KX + sx * 0.54, 1.4 + sy * 0.7, 0.12); scene.add(sc); }

// =====================================================================================
// posar
// =====================================================================================
const FLAG_DROP = unoT + 0.55;                      // el último soldado sube y la banderita LIBRE baja
const meterVal = t => t < FLAG_DROP ? 0.75 : t < metT ? 0.75 + 1.6 * (t - FLAG_DROP) : 0.75 + 1.6 * (metT - FLAG_DROP) + 9 * (t - metT) ** 1.5;
const toCam = v => V(v.x + 0.2, v.y + 0.1, v.z + 3);
const wheelOf = (tx, out) => tx.body.localToWorld(out.set(0.6, 1.08, -0.22));
/** Chofer al volante: manos en el volante salvo que la escena diga otra cosa. */
function driver(tn, tx, t, kk, extra = {}) {
  wheelOf(tx, tmp3);
  const p = seatToon(tn, tx, 0, t, kk, { handL: tmp3.clone().add(V(0, 0.04, 0.09)), handR: tmp3.clone().add(V(0, -0.02, -0.09)), wL: 1, wR: 1, mood: 'happy', ...extra });
  return p;
}
function crewOf(tx, list, t, base, extra = () => ({})) {
  list.forEach(([tn, seat], i) => { const p = seatPos(tx, seat, tmp2); seatToon(tn, tx, seat, t, base + i * 1.3, { mood: 'happy', ...extra(i, p.clone()) }); });
}

function poseParis(t) {
  // 0-4 s: el taxi llega a toda velocidad con los soldados, el taxímetro empieza a correr y sale rodando
  const arrive = 1.5, x0 = PX + 4.6, x1 = PX + 0.7, u = lin(t, 0, arrive), leave = corr1T - 0.05, lu = lin(t, leave, c[1] + 0.2);
  const x = lerp(x0, x1, 1 - (1 - u) ** 2) - 2.6 * lu * lu;
  hero.place(x, 0, 0, PI, x0 - x, (u < 1 || t > leave) ? 1 : 0.25, t, { loaded: true, free: 0 });
  drawMeter(hero.meter, 0.75 + 14 * Math.max(0, t - meterT0 + 0.35));
  bigMeter.rotation.z = 0.012 * Math.sin(t * 30) * (t > meterT0 ? 1 : 0.3);
  driver(drv[0], hero, t, 0, { ...moodAt(t, [[0, 'effort'], [arrive, 'sly'], [meterT0, 'surprised']]) });
  drv[0].head.getWorldPosition(heads.drv);
  crewOf(hero, [[sold[0], 2], [sold[1], 3], [sold[2], 4], [sold[3], 5], [sold[4], 1]], t, 2, (i, p) => {
    const wave = win(t, -0.3 + i * 0.08, c[1] + 0.3, 0.2), e = { y: p.y + hop(t, arrive, 0.06 + 0.02 * i) + hop(t, taxiT + i * 0.06, 0.1), ...moodAt(t, [[0, 'surprised'], [taxiT, 'happy'], [meterT0, 'surprised']]) };
    if (i % 2 === 0) { e.handL = V(p.x - 0.15, p.y + 1.55 + 0.1 * Math.sin(t * 11 + i), p.z + 0.35); e.wL = wave; }
    return e;
  });
  sold[0].head.getWorldPosition(heads.a);
  hero.root.localToWorld(tmp.set(-1.6, 0.3, -0.3));
  if (t < arrive + 0.3 || t > leave) exhaust(t, Math.floor(t / 0.5) * 0.5, tmp.x, tmp.z, 1, 0.3);
  dust(t, arrive - 0.15, x - 1.2, 0.5, -1); dust2(t, arrive - 0.1, x + 1.5, 0.5, 1);
  speedL.forEach((m, i) => { const on = t < arrive || t > leave + 0.15; m.visible = on; if (!on) return; m.position.set(x + 2.0 + 0.3 * ((i * 3) % 5) + 0.3 * Math.sin(t * 40 + i), 0.5 + i * 0.32, 0.7); m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); });
  k.glyphAt(bang, heads.drv, 0, 0.62, popIn(t, arrive - 0.05, arrive + 0.9), 0.1 * Math.sin(t * 9));
  const ml = tmp2.set(KX, 1.4, 0.1);
  sparks.forEach((m, i) => k.glyphAt(m, ml, [-0.7, 0.7, -0.62, 0.64, 0][i], [0.55, 0.45, -0.5, -0.55, 0.85][i], t > meterT0 - 0.2 && t < corr1T + 0.2 ? (0.9 + 0.4 * Math.sin(t * 11 + i * 1.6)) * back(lin(t, meterT0 - 0.2 + i * 0.05, meterT0 + 0.1 + i * 0.05)) : 0, t + i));
}

const mapRing = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 30), new THREE.MeshBasicMaterial({ color: 0xd63c3c, transparent: true, side: THREE.DoubleSide })); mapRing.rotation.x = -PI / 2; scene.add(mapRing);
miniEiffel.userData.s0 = 0.17;
function poseMapa(t) {
  const on = t >= c[1] && t < c[2];
  const g = prog(t, c[1] + 0.1, cercaT + 0.5), L = g * ARROW_LEN;
  arrowG.visible = on && g > 0.01; shaftG.scale.x = Math.max(L, 0.001); headG.position.x = L; headG.scale.setScalar(back(lin(t, c[1] + 0.1, c[1] + 0.5)));
  const d = tmp.copy(P_PARIS).sub(P_ARROW).normalize(), side = V(-d.z, 0, d.x), face = Math.atan2(d.x, d.z);
  minis.forEach((m, i) => {
    m.g.visible = on; if (!on) return;
    const f = Math.max(0.02, g * 0.86 - (i % 3) * 0.08), lat = (i % 2 ? 1 : -1) * (0.42 + 0.12 * (i >> 1));
    m.g.position.copy(P_ARROW).addScaledVector(d, f * (ARROW_LEN + 0.2) - 0.1).addScaledVector(side, lat).setY(0.03);
    m.t.pose(alive({ face, walk: g < 0.99 ? 1 : 0.2, phase: t * 1.9 + i * 0.3, look: V(m.g.position.x, 1.2, m.g.position.z + 4), mood: 'angry', blink: blinkAt(t, i) }, t, i));
  });
  S(miniEiffel, on ? 1 + 0.12 * hop(t, cercaT, 1, 0.5) + 0.1 * hop(t, caerT, 1, 0.5) : 0); miniEiffel.rotation.z = 0.22 * prog(t, caerT, caerT + 0.5) * Math.sin((t - caerT) * 9) * (t > caerT ? 1 : 0); miniFlag.visible = on;
  const pu = (t * 1.2) % 1; mapRing.visible = on; mapRing.position.copy(P_PARIS).setY(0.03); mapRing.scale.setScalar(0.6 + 1.4 * pu * (t > avT ? 1.3 : 1)); mapRing.material.opacity = (1 - pu) * 0.9;
  if (on) k.glyphAt(bang, tmp2.copy(P_PARIS).setY(1.0), 0.25, 0.1, popIn(t, cercaT + 0.05, c[2]), 0.12 * Math.sin(t * 8));
}

const GX = OX - 0.25, GZ = -0.15, STAMP_REST = V(OX + 0.3, 0.845, 0.55), STAMP_ON = V(OX + 0.0, 0.86, 0.42);
function poseDespacho(t) {
  const first = t >= c[2] && t < c[4], second = t >= T_OFF2 && t < c[9];
  if (!first && !second) return;
  phone.rotation.z = first && t > necT && t < necT + 0.6 ? 0.08 * Math.sin(t * 40) : 0;
  if (first) {
    const pointMap = 0, pointPoster = win(t, trenT - 0.25, galT - 0.25, 0.2), toStamp = win(t, reqT - 0.45, reqT + 0.35, 0.15), cheer = win(t, taxis3T - 0.1, END, 0.2);
    const press = win(t, reqT - 0.02, reqT + 0.16, 0.06);
    stamp.visible = true;
    if (toStamp > 0.01) stamp.position.copy(STAMP_REST).lerp(STAMP_ON, prog(t, reqT - 0.45, reqT - 0.15)).setY(STAMP_ON.y + 0.14 * (1 - press) * prog(t, reqT - 0.45, reqT - 0.2));
    else stamp.position.copy(t > reqT ? STAMP_ON : STAMP_REST).add(V(t > reqT ? 0.28 : 0, 0, 0));
    seal.visible = t > reqT;
    const p = { x: GX, z: GZ, face: 0.12, squash: settle(t, reqT + 0.05, 0.16) * breathe(t), y: hop(t, galT, 0.06) + hop(t, taxis3T + 0.1, 0.16),
      look: pointMap > 0.5 ? V(WMAP.x, WMAP.y, -2.1) : pointPoster > 0.5 ? V(OX - 1.55, 2.1, -2.1) : toStamp > 0.5 ? STAMP_ON : V(GX + 0.2, 1.5, 4),
      ...moodAt(t, [[0, 'neutral'], [peroT, 'worried'], [galT, 'sly'], [reqT - 0.3, 'angry'], [taxis3T, 'happy']]) };
    p.handL = talk(t, GX, GZ, -1); p.wL = 0.6 * (1 - pointPoster) * (1 - cheer);
    p.handR = talk(t, GX, GZ, 1, 1.3); p.wR = 0.5;
    if (pointMap > 0.01) { p.handR = V(GX + 0.62, 1.55 + 0.03 * Math.sin(t * 6), GZ + 0.1); p.wR = pointMap; }
    if (pointPoster > 0.01) { p.handL = V(GX - 0.6, 1.55 + 0.03 * Math.sin(t * 6), GZ + 0.1); p.wL = pointPoster; }
    if (toStamp > 0.01) { p.handR = stamp.position.clone().add(V(0, 0.22, 0)); p.wR = toStamp; }
    if (cheer > 0.01) { p.handR = V(GX + 0.3, 1.85 + 0.05 * Math.sin(t * 9), GZ + 0.2); p.wR = cheer; p.handL = V(GX - 0.25, 1.05, GZ + 0.3); p.wL = cheer * 0.8; }
    P(gallieni, p, t, 3); gallieni.head.getWorldPosition(heads.gal);
    // ordenanza en la puerta: saluda y sale corriendo con la orden
    const AX = OX + 2.55, AZ = -1.0, out = taxis3T + 0.1;
    let a;
    if (t < out) a = { x: AX, z: AZ, face: -0.35, look: V(GX, 1.5, GZ), squash: breathe(t, 4), mood: t > reqT ? 'surprised' : 'neutral', handR: V(AX + 0.05, 1.72, AZ + 0.22), wR: win(t, reqT + 0.1, out, 0.15), y: hop(t, reqT + 0.1, 0.12) };
    else a = { ...go(t, out, out + 1.0, AX, AX + 3.2, 0.75), z: AZ, mood: 'happy' };
    P(sold[0], a, t, 7);
    if (t > out) dust(t, out, AX, AZ, -1);
    k.glyphAt(bang, heads.gal, 0, 0.62, popIn(t, reqT, taxis3T), 0.1 * Math.sin(t * 9));
    k.glyphAt(xMark, tmp.set(OX - 1.55, 2.1, -1.9), 0, 0, popIn(t, alcT - 0.05, galT), 0.08 * Math.sin(t * 5));
    k.glyphAt(qMark, heads.gal, 0.05, 0.62, popIn(t, peroT + 0.1, alcT - 0.05), 0.1 * Math.sin(t * 6));
    bill.visible = false; paid.visible = false;
  } else {
    // el Tesoro paga la cuenta
    stamp.visible = true; stamp.position.set(OX - 0.3, 0.845, 0.6); seal.visible = true;
    const CX = OX - 0.5, b = back(lin(t, estT - 0.35, estT + 0.05));
    S(bill, b); bill.rotation.z = 0.04 * Math.sin(t * 2.3); bill.position.y = 1.62 + 0.02 * Math.sin(t * 3);
    S(paid, back(lin(t, pagaT, pagaT + 0.25))); paid.rotation.z = 0.25 + 0.6 * (1 - lin(t, pagaT, pagaT + 0.2));
    const p = { x: CX, z: GZ, face: 0.3, squash: settle(t, pagaT, 0.14) * breathe(t, 2), y: hop(t, pagaT, 0.08) + hop(t, setT, 0.16),
      look: t < estT ? V(CX, 1.5, 4) : t < setT ? V(OX + 0.4, 1.5, 0.1) : V(CX + 0.2, 1.5, 4),
      ...moodAt(t, [[0, 'neutral'], [estT, 'sly'], [setT - 0.1, 'surprised'], [franT + 0.2, 'worried']]) };
    p.handR = V(OX - 0.08, 1.5 + 0.02 * Math.sin(t * 3), 0.08); p.wR = b;
    p.handL = talk(t, CX, GZ, -1); p.wL = 0.6;
    if (t > franT) { p.handL = V(CX - 0.2, 1.62, GZ + 0.28); p.wL = prog(t, franT, franT + 0.25); }
    P(clerk, p, t, 5); clerk.head.getWorldPosition(heads.clk);
    COINS.forEach((m, i) => {
      const t0 = setT - 0.15 + i * 0.1, dt = t - t0; m.visible = dt > 0; if (!m.visible) return;
      const x = OX - 1.3 + ((i * 0.73) % 2.9), z = 0.9 + (i % 3) * 0.35, y = Math.max(0.03, 3.4 - 6 * dt * dt);
      m.position.set(x, y, z); m.rotation.set(y > 0.03 ? t * 7 + i : PI / 2 * 0, 0, y > 0.03 ? t * 5 : 0.3 * i);
    });
    sparks.forEach((m, i) => k.glyphAt(m, tmp.set(OX + 0.4, 1.5, 0.1), [-0.6, 0.6, -0.5, 0.55, 0][i], [0.5, 0.4, -0.45, -0.5, 0.75][i], t > pagaT ? (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)) * back(lin(t, pagaT, pagaT + 0.3)) : 0, t + i));
  }
}

const INV = [[IX + 0.4, 0.6], [IX - 3.3, -1.3], [IX + 3.7, -1.5], [IX - 1.4, -3.4], [IX + 2.1, -3.6], [IX - 4.4, -5.4]];
const BOARD = [c[5] + 0.3, c[5] + 0.75, c[5] + 1.2, cuatroT, unoT + 0.1], BOARD_SEAT = [2, 3, 4, 5, 1];
function poseInvalidos(t) {
  INV.forEach(([sx, sz], i) => {
    const t0 = c[4] + (i ? 0.25 + i * 0.4 : 0), d = 1.35, u = lin(t, t0, t0 + d), x = lerp(sx + 9, sx, 1 - (1 - u) ** 2);
    const tx = taxis[i];
    tx.place(x, 0, sz, PI, sx + 9 - x, u < 1 ? 1 : 0.15, t, { loaded: i ? t > c[5] + 0.4 * i : t > BOARD[0], night: true, free: i ? (t > c[5] + 1 + 0.3 * i ? 0 : 1) : (t < FLAG_DROP ? 1 : 1 - prog(t, FLAG_DROP, FLAG_DROP + 0.2)) });
    if (i) {
      driver(drv[i], tx, t, i * 2.1, { mood: 'neutral' });
      for (let j = 0; j < 2; j++) { const tb = c[5] + 0.2 + i * 0.35 + j * 0.25; if (t < tb) continue; const sp = seatPos(tx, [2, 3][j], tmp2);
        seatToon(sold[5 + (i - 1) * 2 + j], tx, [2, 3][j], t, i + j * 3, { y: sp.y + hop(t, tb, 0.25), squash: settle(t, tb + 0.25, 0.2), mood: 'happy' }); }
    }
    if (u < 1) { tx.root.localToWorld(tmp.set(-1.6, 0.3, -0.3)); (i % 2 ? exhaust2 : exhaust)(t, t0 + 0.2, tmp.x, tmp.z, 1, 0.3); }
  });
  drawMeter(hero.meter, meterVal(t));
  // el chofer del taxi principal
  const honk = win(t, senT + 0.1, senT + 0.6, 0.1), capT = win(t, c[6] + 0.2, senT, 0.2);
  const pd = driver(drv[0], hero, t, 0, { ...moodAt(t, [[0, 'neutral'], [c[4] + 1.4, 'happy'], [c[6] + 0.1, 'happy'], [jovT - 0.1, 'worried'], [guerT + 0.3, 'neutral']]),
    look: t > c[6] ? V(IX - 0.1, 1.5, 3.2) : V(IX + 2, 1.4, 3) });
  drv[0].head.getWorldPosition(heads.drv);
  if (capT > 0.01 || honk > 0.01) {
    const pz = { ...moodAt(t, [[0, 'happy']]), look: V(IX - 0.1, 1.5, 3.2) };
    hero.body.localToWorld(tmp.set(0.18, 0.98, -0.58));
    driver(drv[0], hero, t, 0, { ...pz, handL: capT > 0.01 ? V(heads.drv.x + 0.05, heads.drv.y + 0.3, heads.drv.z + 0.1) : tmp3.clone().add(V(0, 0.04, 0.09)), wL: 1,
      handR: honk > 0.01 ? tmp.clone() : tmp3.clone().add(V(0, -0.02, -0.09)), wR: 1 });
    drv[0].head.getWorldPosition(heads.drv);
  }
  hero.bulb.scale.set(1, 1 - 0.45 * honk * Math.abs(Math.sin(t * 18)), 1);
  // los cinco soldados que suben
  BOARD.forEach((tb, i) => {
    const tn = sold[i], seat = BOARD_SEAT[i];
    if (t < tb - 1.1) { tn.root.visible = false; return; }
    if (t < tb) {
      const doorX = seat === 1 ? IX + 0.05 : IX + 1.16;
      P(tn, { ...go(t, tb - 1.1, tb - 0.05, IX + 4.8, doorX, 0.7), z: 1.6, lean: 0.12, mood: 'happy' }, t, i);
      if (i === 0) dust(t, tb - 1.1, IX + 4.8, 1.6, 1);
      return;
    }
    const sp = seatPos(hero, seat, tmp2);
    seatToon(tn, hero, seat, t, i * 1.3, { y: sp.y + hop(t, tb, 0.3), squash: settle(t, tb + 0.3, 0.2),
      look: t > c[6] ? heads.drv : V(sp.x + 0.4, sp.y + 1.3, sp.z + 3), ...moodAt(t, [[0, 'surprised'], [tb + 0.3, 'happy']]) });
  });
  sold[0].head.getWorldPosition(heads.a);
  // un sargento que pasa con un farol
  const su = (t * 0.32) % 2, sx = IX - 2.2 + 4.4 * (su < 1 ? su : 2 - su);
  P(sold[15], { x: sx, z: -2.3, face: su < 1 ? PI / 2 : -PI / 2, walk: 1, phase: t * 0.32 * 4.4 / 0.92, look: V(sx + (su < 1 ? 1 : -1), 1.3, 2), mood: 'neutral', handR: V(sx + 0.25, 0.95, -2.1), wR: 1 }, t, 11);
  sold[15].hand(1, tmp); sarge.position.copy(tmp).add(V(0, -0.12, 0)); sarge.visible = true;
  // contador de los que suben
  okCount.forEach((m, i) => { const tb = BOARD[i]; k.glyphAt(m, seatPos(hero, BOARD_SEAT[i], tmp).add(V(0, 1.95, 0)), 0, 0, t < c[6] ? popIn(t, tb + 0.1, tb + 1.3) : 0, 0); });
  // nube de pensamiento
  const th = popIn(t, jovT - 0.15, c[7] + 0.1);
  thought.visible = th > 0.01; thought.position.set(heads.drv.x + 0.5, heads.drv.y + 0.78 + 0.03 * Math.sin(t * 3), heads.drv.z + 0.25); thought.scale.setScalar(Math.max(th, 0.001));
  invLamps.forEach((h, i) => { h.material.opacity = 0.32 + 0.05 * Math.sin(t * 7 + i * 2); });
  stars.forEach((m, i) => { m.scale.setScalar(0.7 + 0.3 * Math.sin(t * 3 + i)); });
}
const sarge = new THREE.Group(); scene.add(sarge);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.16, 10), flat(BRASS)), 0.01); sarge.add(b); const gg = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), basic(0xffd860)); sarge.add(gg); const h = halo(sarge, 0xffe39a, 0.32, 0.35); h.position.z = 0.05; }
const okCount = ['1', '2', '3', '4', '5'].map(s => gl(s, '#ffd23a', 0.42));

function poseRuta(t) {
  const sc = t * ROAD_V;
  roadMap.offset.x = -sc / 2;
  roadside.forEach(o => { o.position.x = RX - 9 + ((o.userData.u + sc) % ROAD_SPAN + ROAD_SPAN) % ROAD_SPAN; });
  fieldStuff.forEach(o => { o.position.x = RX - 9 + ((o.userData.u + sc * 0.45) % ROAD_SPAN + ROAD_SPAN) % ROAD_SPAN; });
  for (let i = 0; i < 5; i++) {
    const tx = taxis[i], x = RX + i * 3.6 + 0.15 * Math.sin(t * 0.9 + i * 1.7), z = 0.05 * Math.sin(t * 1.3 + i);
    tx.place(x, 0, z, PI, sc + i, 1, t, { loaded: true, night: true, free: 0 });
    if (i) {
      driver(drv[i], tx, t, i * 2.1, { mood: 'neutral' });
      for (let j = 0; j < 2; j++) seatToon(sold[5 + (i - 1) * 2 + j], tx, [2, 3][j], t, i + j * 3, { mood: j ? 'happy' : 'neutral' });
    }
    tx.tailHalo.scale.setScalar(1 + (i === 0 ? 0.6 * win(t, luzT - 0.3, c[8], 0.2) : 0) + 0.12 * Math.sin(t * 6 + i));
  }
  drawMeter(hero.meter, meterVal(t));
  const meterLook = hero.body.localToWorld(V(0.62, 1.2, -0.62));
  driver(drv[0], hero, t, 0, { ...moodAt(t, [[0, 'happy'], [mejorT, 'sly'], [corrT + 0.3, 'happy']]), look: t > metT && t < corrT + 0.4 ? meterLook : V(RX - 0.5, 1.6, 3.4) });
  drv[0].head.getWorldPosition(heads.drv);
  crewOf(hero, [[sold[0], 2], [sold[1], 3], [sold[2], 4], [sold[3], 5], [sold[4], 1]], t, 2, (i, p) => ({
    look: t > metT && i === 4 ? meterLook : V(p.x + 0.4, p.y + 1.3, p.z + 3), ...moodAt(t, [[0, i === 2 ? 'sly' : 'happy'], [metT + 0.1, i === 4 ? 'surprised' : 'happy']]),
    y: p.y + (i === 4 ? hop(t, metT + 0.15, 0.08) : 0) }));
  sold[4].head.getWorldPosition(heads.a);
  hero.root.localToWorld(tmp.set(-1.6, 0.3, -0.3)); exhaust(t, Math.floor(t / 0.45) * 0.45, tmp.x, tmp.z, 1, 0.3);
  taxis[1].root.localToWorld(tmp.set(-1.6, 0.3, -0.3)); exhaust2(t, Math.floor(t / 0.5) * 0.5 + 0.2, tmp.x, tmp.z, 1, 0.3);
  speedL.forEach((m, i) => { m.visible = true; const u = ((t * 2.2 + i * 0.37) % 1); m.position.set(RX - 1.8 + 5 * u, 0.35 + i * 0.3, 0.85); m.material.opacity = 0.45 * Math.sin(PI * u); });
  sparks.forEach((m, i) => k.glyphAt(m, meterLook, [-0.2, 0.22, -0.18, 0.2, 0][i], [0.16, 0.12, -0.14, -0.16, 0.24][i], t > corrT ? (0.5 + 0.4 * Math.sin(t * 9 + i * 1.6)) * back(lin(t, corrT, corrT + 0.3)) * 0.5 : 0, t + i));
  stars.forEach((m, i) => { m.scale.setScalar(0.7 + 0.3 * Math.sin(t * 3 + i)); });
}

const GER0 = [[FX - 1.0, -0.6], [FX - 0.3, -1.2], [FX + 0.3, -0.5], [FX + 0.9, -1.3]], GDIR = V(-0.85, 0, -0.53).normalize();
const FTAXI = { x: FX + 3.1, z: 0.45, ry: PI + 0.3 };
function poseFrente(t) {
  // humo lejano (la batalla solo se insinúa)
  smoke.forEach((m, i) => { const u = ((t * 0.18 + i / 9) % 1); m.position.set(FX - 7 + (i * 1.7) % 14 + 0.6 * u, 0.8 + 3.2 * u, -13 - (i % 3)); m.scale.setScalar(0.8 + 2.4 * u); m.material.opacity = 0.7 * (1 - u); });
  // los alemanes retroceden
  ger.forEach((tn, i) => {
    if (t >= c[10]) { tn.root.visible = false; return; }
    const d = 0.95 * Math.max(0, t - (c[9] + 0.3 + i * 0.15)), x = GER0[i][0] + GDIR.x * d, z = GER0[i][1] + GDIR.z * d;
    P(tn, { x, z, face: Math.atan2(GDIR.x, GDIR.z), walk: d > 0 ? 1 : 0, phase: d / 0.92, look: V(x - 1.2, 1.4, z + 3), mood: 'worried', squash: breathe(t, i) }, t, 20 + i);
  });
  ger[0].head.getWorldPosition(heads.front);
  // los franceses festejan
  [[FX - 2.5, 0.7], [FX - 1.75, 0.35], [FX - 1.0, 0.8]].forEach(([x, z], i) => {
    const up = win(t, retT + 0.2 + i * 0.1, END, 0.2), cheer = 0.08 * Math.abs(Math.sin(t * 9 + i));
    P(sold[5 + i], { x, z, face: 0.35 - i * 0.2, look: t >= c[10] ? V(train.position.x - 3, 1.8, RAIL_Z) : V(x + 0.3, 1.5, 4), squash: settle(t, ganaT + 0.3, 0.15) * breathe(t, i),
      y: hop(t, ganaT + i * 0.08, 0.22) + hop(t, marneT + i * 0.1, 0.12), ...moodAt(t, [[0, 'surprised'], [retT + 0.2, 'happy'], [c[10] + 0.3, 'surprised']]),
      handL: V(x - 0.25, 1.85 + cheer, z + 0.15), handR: V(x + 0.25, 1.85 + cheer, z + 0.15), wL: up, wR: up * (t >= c[10] ? 0 : 1) }, t, 30 + i);
  });
  // el taxi parado al costado, con el chofer que se encoge de hombros
  hero.place(FTAXI.x, 0, FTAXI.z, FTAXI.ry, 0, 0.15, t, { loaded: true, free: 0 });
  drawMeter(hero.meter, meterVal(T_OFF2));
  const shrug = win(t, pero9T - 0.1, c[10] + 0.4, 0.2);
  const pd = seatPos(hero, 0, V(0, 0, 0));
  driver(drv[0], hero, t, 0, { ...moodAt(t, [[0, 'happy'], [pero9T - 0.1, 'worried'], [ganaronT + 0.3, 'surprised'], [c[10] + 0.4, 'surprised'], [tren10T, 'worried']]),
    look: t >= c[10] ? V(train.position.x - 4, 1.8, RAIL_Z) : V(pd.x - 0.3, 1.6, 4),
    ...(shrug > 0.01 ? { handL: V(pd.x - 0.42, pd.y + 1.12, pd.z + 0.25), handR: V(pd.x + 0.42, pd.y + 1.12, pd.z + 0.25), wL: shrug, wR: shrug } : {}) });
  drv[0].head.getWorldPosition(heads.drv);
  crewOf(hero, [[sold[0], 2], [sold[1], 3], [sold[2], 4], [sold[3], 5], [sold[4], 1]], t, 2, (i, p) => ({ look: t >= c[10] ? V(train.position.x - 3, 1.8, RAIL_Z) : V(p.x, p.y + 1.3, p.z + 3),
    ...moodAt(t, [[0, 'happy'], [c[10] + 0.3 + i * 0.1, 'surprised']]), y: p.y + hop(t, cuat10T + i * 0.08, 0.12) }));
  sold[0].head.getWorldPosition(heads.a);
  k.glyphAt(qMark, heads.drv, 0.05, 0.66, popIn(t, ganaronT - 0.25, c[10] + 0.5), 0.12 * Math.sin(t * 6));
  // el tren
  train.visible = t >= c[10] - 0.3;
  const tx0 = FX - 5.6 + 3.4 * Math.max(0, t - c[10]);
  train.position.set(tx0, 0.3, RAIL_Z);
  trainWheels.forEach(w => { w.rotation.z = -(t - c[10]) * 3.4 / 0.3; });
  trainSmoke.forEach((m, i) => { const u = ((t * 1.3 + i / 6) % 1); m.visible = train.visible; m.position.set(tx0 + 1.6 - 1.6 * u, 2.4 + 1.1 * u, RAIL_Z); m.scale.setScalar(0.6 + 1.8 * u); m.material.opacity = 0.85 * (1 - u); });
  okMark.visible = false;
}

const HX = UX - 1.35, HZ = 0.3;
function poseMuseo(t) {
  const tilt = 0.3 * prog(t, simbT - 0.1, simbT + 0.3);
  beamG.rotation.z = tilt * (t > simbT + 0.3 ? 1 - 0.25 * Math.exp(-5 * (t - simbT - 0.3)) * Math.cos(14 * (t - simbT - 0.3)) : 1);
  pans.forEach(p => { p.rotation.z = -beamG.rotation.z + 0.03 * Math.sin(t * 2 + p.position.x); });
  const pointL = win(t, simbT - 0.3, decT + 0.1, 0.2), pointR = win(t, decT - 0.1, pero11T, 0.2), toTaxi = win(t, pero11T - 0.1, END + 1, 0.3);
  scale.localToWorld(tmp.set(-0.47, 1.25, 0)); const panL = tmp.clone(); scale.localToWorld(tmp.set(0.47, 1.25, 0)); const panR = tmp.clone();
  const no = t > decT ? 0.25 * Math.sin((t - decT) * 12) * win(t, decT, decT + 0.8, 0.1) : 0;
  const p = { x: HX, z: HZ, face: lerp(0.45, 0.9, toTaxi), squash: breathe(t, 3), tilt: no, y: hop(t, leyT, 0.14),
    look: toTaxi > 0.5 ? V(PED.x, 1.6, PED.z) : pointL > 0.5 ? panL : pointR > 0.5 ? panR : V(HX + 0.3, 1.5, 4),
    ...moodAt(t, [[0, 'neutral'], [histT, 'sly'], [simbT, 'happy'], [decT, 'sly'], [pero11T, 'surprised'], [leyT - 0.2, 'happy']]) };
  p.handL = talk(t, HX, HZ, -1); p.wL = 0.6 * (1 - toTaxi);
  p.handR = talk(t, HX, HZ, 1, 1.1); p.wR = 0.5;
  if (pointL > 0.01) { p.handR = panL.clone().add(V(-0.05, 0.2, 0.1)); p.wR = pointL; }
  if (pointR > 0.01) { p.handR = panR.clone().add(V(-0.1, 0.25, 0.1)); p.wR = pointR; }
  if (toTaxi > 0.01) { p.handR = V(HX + 0.6, 1.4, HZ + 0.2); p.wR = toTaxi; }
  P(historian, p, t, 8); historian.head.getWorldPosition(heads.his);
  hero.place(PED.x, PED.h, PED.z, PI - 0.45, 0, 0, t, { loaded: false, free: 1 });
  drawMeter(hero.meter, meterVal(T_OFF2));
  const DX = PED.x + 2.55, DZ = 1.0, sal = win(t, pero11T + 0.2, END + 1, 0.2);
  P(drv[0], { x: DX, z: DZ, face: -0.35, look: V(DX - 0.2, 1.5, 4), squash: breathe(t, 1), y: hop(t, leyT + 0.05, 0.2), ...moodAt(t, [[0, 'neutral'], [pero11T, 'happy']]),
    handR: V(DX - 0.16, 1.72, DZ + 0.22), wR: sal, handL: V(DX + 0.25, 0.86, DZ + 0.1), wL: 0.7 }, t, 0);
  drv[0].head.getWorldPosition(heads.drv);
  beams.forEach((b, i) => { b.material.opacity = (0.12 + 0.05 * Math.sin(t * 3 + i)) * (0.4 + 0.6 * prog(t, pero11T - 0.2, pero11T + 0.4)); });
  sparks.forEach((m, i) => k.glyphAt(m, tmp.set(PED.x, 1.6, PED.z + 0.8), [-1.4, 1.5, -1.0, 1.2, 0.1][i], [0.7, 0.9, -0.3, -0.1, 1.1][i], t > pero11T ? (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)) * back(lin(t, pero11T + 0.2 + i * 0.1, pero11T + 0.5 + i * 0.1)) : 0, t * 1.5 + i));
}

// ---------- cámara ----------
k.shots([
  // PARÍS (el taxi llega, el taxímetro empieza a correr)
  { t: 0, pos: [PX + 5.2, 1.7, 8.2], look: [PX + 4.9, 1.5, 0.2] },
  { t: 1.0, glide: true, pos: [PX + 1.15, 1.85, 8.0], look: [PX + 1.15, 1.5, 0.2] },
  { t: meterT0 - 0.45, cut: true, pos: [KX, 1.45, 5.2], look: [KX, 1.4, 0] },
  { t: corr1T - 0.15, cut: true, pos: [PX + 0.7, 1.9, 7.4], look: [PX + 0.7, 1.4, 0.2] },
  // MAPA
  { t: c[1], pos: [MX + 0.2, 8.6, 1.2], look: [MX + 0.2, 0, -2.8], cut: true },
  { t: alemT - 0.1, pos: [MX + 0.5, 7.0, -1.0], look: [MX + 0.4, 0, -3.6] },
  { t: cercaT - 0.15, pos: [MX - 0.6, 3.8, 0.4], look: [MX - 0.7, 0, -2.5] },
  { t: capT - 0.1, pos: [MX - 0.9, 2.0, 0.3], look: [MX - 0.72, 0.5, -2.4] },
  // DESPACHO
  { t: c[2], pos: [OX - 0.55, 2.0, 4.8], look: [OX - 0.55, 1.8, -1.2], cut: true },
  { t: alcT + 0.55, pos: [GX + 0.1, 1.7, 3.3], look: [GX + 0.05, 1.55, -0.3] },
  { t: ideaT - 0.1, pos: [GX + 0.1, 1.65, 2.5], look: [GX + 0.05, 1.6, -0.3] },
  { t: reqT - 0.3, pos: [OX - 0.05, 1.8, 4.4], look: [OX - 0.08, 1.35, 0.1] },
  { t: taxis3T - 0.05, pos: [OX - 0.2, 1.85, 5.2], look: [OX - 0.1, 1.5, -0.6] },
  // INVÁLIDOS
  { t: c[4], pos: [IX + 0.6, 3.0, 11.5], look: [IX + 0.3, 3.0, -6] },
  { t: seisT - 0.1, pos: [IX + 1.0, 5.2, 10.5], look: [IX + 0.3, 1.2, -3] },
  { t: renT - 0.1, pos: [IX + 0.6, 1.6, 6.2], look: [IX + 0.4, 1.1, 0.6] },
  { t: invT - 0.1, pos: [IX - 0.2, 5.4, 10.5], look: [IX - 0.3, 2.2, -6] },
  { t: c[5], pos: [IX + 1.8, 2.5, 7.8], look: [IX + 1.5, 1.1, 0.4] },
  { t: cuatroT - 0.1, pos: [IX + 1.5, 2.1, 5.8], look: [IX + 0.9, 1.5, 0.6] },
  { t: unoT - 0.05, pos: [IX + 0.9, 2.0, 5.4], look: [IX + 0.2, 1.5, 0.6] },
  { t: c[6], pos: [IX - 0.5, 1.9, 5.0], look: [IX - 0.1, 1.5, 0.7] },
  { t: senT - 0.1, pos: [IX + 0.15, 1.75, 3.8], look: [IX - 0.05, 1.6, 0.7] },
  { t: jovT - 0.2, pos: [IX - 0.3, 2.1, 5.2], look: [IX + 0.1, 1.9, 0.7] },
  { t: guerT - 0.1, pos: [IX - 0.4, 2.3, 5.8], look: [IX - 0.1, 1.9, 0.7] },
  // RUTA
  { t: c[7], pos: [RX - 5.0, 2.4, 6.6], look: [RX + 3.0, 1.0, -0.5], cut: true },
  { t: caravT, pos: [RX - 2.6, 1.5, 4.4], look: [RX + 0.6, 1.1, 0] },
  { t: rutaT, pos: [RX + 4.5, 5.0, 9.5], look: [RX + 6.5, 0.6, -1.5] },
  { t: luzT - 0.3, pos: [RX + 3.9, 1.9, 3.2], look: [RX + 1.2, 0.85, 0.2] },
  { t: c[8], pos: [RX - 0.6, 1.9, 5.0], look: [RX - 0.3, 1.4, 0.5] },
  { t: metT - 0.1, pos: [RX - 0.9, 1.7, 3.8], look: [RX - 0.5, 1.35, 0.6] },
  { t: corrT + 0.5, pos: [RX - 1.0, 1.7, 3.8], look: [RX - 0.5, 1.35, 0.6] },
  // DESPACHO: el Tesoro paga
  { t: T_OFF2, pos: [OX - 0.1, 1.8, 5.8], look: [OX - 0.05, 1.5, -0.4], cut: true },
  { t: pagaT - 0.15, pos: [OX + 0.35, 1.55, 3.1], look: [OX + 0.4, 1.4, 0.1] },
  { t: setT - 0.1, pos: [OX, 2.0, 6.4], look: [OX, 1.6, -0.3] },
  // FRENTE
  { t: c[9], pos: [FX + 0.2, 2.4, 8.5], look: [FX + 0.6, 1.4, -3] },
  { t: retT, pos: [FX + 0.6, 1.75, 5.0], look: [FX + 0.2, 1.4, -1.0] },
  { t: marneT - 0.1, pos: [FX - 1.6, 1.6, 4.4], look: [FX - 1.75, 1.45, 0.4] },
  { t: pero9T - 0.1, pos: [FX + 2.6, 1.7, 5.2], look: [FX + 2.9, 1.2, 0.5] },
  { t: ganaronT - 0.05, pos: [FX + 2.75, 1.6, 3.5], look: [FX + 2.75, 1.45, 0.75] },
  { t: c[10], pos: [FX + 2.9, 2.0, 8.6], look: [FX + 2.9, 1.4, 0.4] },
  { t: cuat10T - 0.1, pos: [FX + 3.4, 1.9, 6.8], look: [FX + 3.5, 1.4, 0.5] },
  { t: casiT - 0.1, pos: [FX - 0.2, 2.6, 7.6], look: [FX - 0.2, 1.7, -3.5] },
  { t: tren10T - 0.1, pos: [FX + 1.2, 2.0, 4.8], look: [FX + 0.6, 1.6, -3.5] },
  // MUSEO
  { t: c[11], pos: [UX - 0.8, 1.9, 5.4], look: [UX - 0.8, 1.4, 0] },
  { t: simbT - 0.2, pos: [UX - 0.6, 1.7, 4.8], look: [UX - 0.6, 1.3, 0.3] },
  { t: decT - 0.05, pos: [UX - 1.2, 1.7, 3.4], look: [UX - 1.15, 1.5, 0.3] },
  { t: pero11T - 0.1, pos: [UX + 1.7, 2.3, 7.8], look: [UX + 1.7, 1.4, -0.5] },
  { t: leyT - 0.35, pos: [UX + 1.7, 1.9, 5.2], look: [UX + 1.7, 1.55, -0.3] },
  { t: vezT - 0.1, pos: [UX + 1.7, 1.6, 3.9], look: [UX + 1.7, 1.3, -0.5] },
].map(s => s.t === c[9] || s.t === c[11] ? { ...s, cut: true } : s));

// ---------- carteles ----------
const above = v => () => tmp3.copy(v).setY(v.y + 0.4);
tag({ text: '1914 · PARÍS', big: true, off: BIG, from: -0.5, to: taxiT + 0.15 });
tag({ text: 'Miles de soldados', at: above(heads.a), off: [-40, -290], from: -0.5, to: taxiT - 0.1 });
tag({ text: '¡Guerra… en taxi!', big: true, off: BIG, from: taxiT + 0.25, to: meterT0 - 0.1 });
tag({ text: '¡Taxímetro corre!', big: true, off: BIG, from: meterT0, to: c[1] });
tag({ text: 'Septiembre 1914', big: true, off: BIG, from: c[1] + 0.05, to: alemT - 0.1 });
tag({ text: 'Ejército alemán', at: () => tmp3.copy(minis[0].g.position).setY(0.3), off: [180, -260], from: alemT, to: cercaT + 0.15 });
tag({ text: '¡Cerca de París!', big: true, off: BIG, from: cercaT, to: capT - 0.05 });
tag({ text: '¡París puede caer!', big: true, off: BIG, from: capT, to: c[2] });
tag({ text: '¡Faltan trenes!', big: true, off: [540, 330], from: trenT, to: galT - 0.1 });
tag({ text: 'General Gallieni', at: above(heads.gal), off: [190, -320], from: galT, to: ideaT - 0.1 });
tag({ text: '¿Una idea loca?', big: true, off: BIG, from: ideaT, to: reqT - 0.2 });
tag({ text: '¡Requisa!', big: true, off: BIG, from: reqT, to: taxis3T - 0.1 });
tag({ text: 'Los taxis de París', big: true, off: BIG, from: taxis3T, to: c[4] });
tag({ text: 'De noche', big: true, off: BIG, from: nocheT - 0.1, to: seisT - 0.1 });
tag({ text: '~600 taxis', big: true, off: BIG, from: seisT, to: renT - 0.1 });
tag({ text: 'Renault AG', at: () => hero.root.localToWorld(tmp3.set(1.2, 1.0, 0)), off: [-200, -360], from: renT - 0.05, to: invT - 0.2 });
tag({ text: 'Los Inválidos', at: () => tmp3.set(IX - 0.2, 9.2, -14), off: [220, 140], from: invT - 0.05, to: c[5] });
tag({ text: '5 por taxi', big: true, off: BIG, from: cincoT, to: cuatroT - 0.1 });
tag({ text: '4 atrás', at: () => seatPos(hero, 4, tmp3).setY(1.8), off: [-110, -500], from: cuatroT, to: unoT - 0.1 });
tag({ text: '1 adelante', at: () => seatPos(hero, 1, tmp3).setY(1.8), off: [170, -480], from: unoT, to: c[6] });
tag({ text: 'El chofer', at: above(heads.drv), off: [-260, -330], from: chofT - 0.1, to: c[6] + 0.1 });
tag({ text: '¡Todavía más raro!', big: true, off: BIG, from: c[6] + 0.15, to: senT - 0.25 });
tag({ text: 'De 55 a 65 años', big: true, off: [540, 330], from: senT - 0.1, to: jovT - 0.2 });
tag({ text: 'Los jóvenes…', big: true, off: [540, 330], from: jovT, to: c[7] });
tag({ text: '¡en la guerra!', big: true, off: [540, 430], from: guerT, to: c[7] });
tag({ text: 'En caravana', big: true, off: BIG, from: caravT, to: luzT - 0.3 });
tag({ text: 'Luz del de adelante', at: () => taxis[0].root.localToWorld(tmp3.set(-1.7, 0.62, -0.42)), off: [-160, -380], from: luzT, to: c[8] });
tag({ text: '¡El taxímetro corre!', big: true, off: [540, 330], from: metT + 0.05, to: T_OFF2 });
tag({ text: 'El Estado paga', at: above(heads.clk), off: [-170, -320], from: estT, to: setT - 0.1 });
tag({ text: '~70.000 francos', big: true, off: BIG, from: setT, to: c[9] });
tag({ text: '¡Retroceden!', at: above(heads.front), off: [170, -300], from: retT, to: marneT - 0.2 });
tag({ text: 'Batalla del Marne', big: true, off: BIG, from: marneT - 0.1, to: pero9T - 0.1 });
tag({ text: '¿Gracias a los taxis?', big: true, off: [540, 520], from: ganaronT - 0.1, to: c[10] });
tag({ text: '~4.000 en taxi', big: true, off: BIG, from: cuat10T, to: casiT - 0.1 });
tag({ text: 'Casi todos: en tren', big: true, off: BIG, from: casiT + 0.2, to: c[11] });
tag({ text: 'Historiadores', at: above(heads.his), off: [200, -320], from: histT - 0.1, to: simbT - 0.1 });
tag({ text: 'Más simbólico…', big: true, off: [540, 330], from: simbT, to: pero11T - 0.1 });
tag({ text: '…que decisivo', big: true, off: [540, 430], from: decT, to: pero11T - 0.1 });
tag({ text: 'Hoy, en el Museo del Ejército', at: () => tmp3.set(PED.x - 0.6, 2.2, PED.z), off: [-60, -330], from: pero11T + 0.1, to: leyT - 0.3 });
tag({ text: '¡LEYENDA!', big: true, off: BIG, from: leyT - 0.1, to: vezT - 0.1 });
tag({ text: '1914 · EN TAXI', big: true, off: BIG, from: vezT, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(0.05, 'roll', 0.5);
sfx(1.5, 'thud', 0.6);
sfx(taxiT - 0.05, 'boom', 0.45);
sfx(meterT0, 'tap', 0.55); sfx(corr1T, 'tap', 0.55); sfx(corr1T + 0.35, 'roll', 0.45);
sfx(alemT - 0.4, 'roll', 0.4); sfx(cercaT, 'boom', 0.4);
sfx(alcT, 'pop', 0.6);
sfx(reqT, 'riser_to', 1); sfx(reqT, 'boom', 0.55); sfx(reqT + 0.02, 'thud', 0.9);
sfx(c[4] + 0.1, 'roll', 0.5);
BOARD.forEach(tb => sfx(tb, 'tap', 0.5));
sfx(FLAG_DROP, 'clang', 0.4);
sfx(senT + 0.15, 'puff', 0.5);
sfx(c[7] + 0.05, 'roll', 0.6);
sfx(metT, 'tap', 0.6); sfx(metT + 0.5, 'tap', 0.5); sfx(corrT, 'tap', 0.6); sfx(corrT + 0.4, 'tap', 0.5);
sfx(loT, 'riser_to', 1); sfx(loT, 'boom', 0.5); sfx(pagaT, 'thud', 0.8); sfx(setT, 'boom', 0.45);
sfx(retT, 'puff', 0.4); sfx(marneT, 'boom', 0.4);
sfx(ganaronT, 'boom', 0.35);
sfx(c[10] + 0.1, 'roll', 0.7); sfx(casiT, 'clang', 0.4);
sfx(simbT + 0.25, 'thud', 0.7);
sfx(leyT - 0.1, 'boom', 0.5);

// ---------- cuadro ----------
k.follow(t => t < c[1] ? heads.a : t < c[2] ? P_PARIS : t < c[4] ? heads.gal : t < c[7] ? heads.a : t < T_OFF2 ? heads.drv : t < c[9] ? heads.clk : t < c[11] ? heads.drv : heads.his);
k.run(t => {
  ALL.forEach(tn => { tn.root.visible = false; }); taxis.forEach(tx => { tx.root.visible = false; });
  GLYPHS.forEach(m => { m.visible = false; }); COINS.forEach(m => { m.visible = false; }); speedL.forEach(m => { m.visible = false; });
  thought.visible = false; bill.visible = false; paid.visible = false; sarge.visible = false; train.visible = false; trainSmoke.forEach(m => { m.visible = false; });
  minis.forEach(m => { m.g.visible = false; }); arrowG.visible = false;
  const night = t >= c[4] && t < T_OFF2, dawn = t >= c[9] && t < c[11];
  scene.background = night ? SKY_NIGHT : dawn ? SKY_DAWN : SKY_DAY;
  AMB.intensity = night ? 1.5 : dawn ? 1.6 : 1.72; AMB.color.set(night ? 0xd6d2f0 : 0xe9e0ff);
  SUN.intensity = night ? 1.1 : 2.05; SUN.color.set(night ? 0xffe6cc : dawn ? 0xffc89a : 0xfff0d6);
  if (t < c[1]) poseParis(t);
  else if (t < c[2]) poseMapa(t);
  else if (t < c[4]) poseDespacho(t);
  else if (t < c[7]) poseInvalidos(t);
  else if (t < T_OFF2) poseRuta(t);
  else if (t < c[9]) poseDespacho(t);
  else if (t < c[11]) poseFrente(t);
  else poseMuseo(t);
  for (const f of flags) f(t);
});
