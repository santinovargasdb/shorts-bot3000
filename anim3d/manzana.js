// Episodio (En 60 Segundos): por qué la manzana cortada se pone marrón.
// Cuatro decorados lado a lado en x: COCINA (0), ADENTRO DE LA CÉLULA (40), LABORATORIO (80).
// Las moléculas (fenoles, enzima, oxígeno, vitamina C) son blobs con cara hechos por código; todas las
// partículas usan tamaños ABSOLUTOS (nada de setScalar sobre geometrías de tamaño 1).
//
// LISTA DE TOMAS (tiempos de out/manzana/timing.json)
//  0.0  cocina, general: el chef baja el cuchillo sobre la manzana entera (cuadro 0, cartel grande)
//  0.6  la manzana se abre en dos mitades
//  1.45 primer plano de las mitades que se ponen marrones
//  2.75 primer plano de la cara del chef: "no se está pudriendo" (niega con la cabeza)
//  4.07 general de la cocina, signo de pregunta; 5.3 detalle de la mitad; 6.5 empuje hacia el corte
//  7.57 CORTE a la célula (general); 8.8 la enzima; 10.0 los fenoles; 11.2 general con la pared que los separa
// 12.36 cuchillo gigante desde arriba; 12.85 baja; 13.5 la pared se rompe; 14.2 se mezclan; 15.3 primer plano del contacto
// 16.07 general, entra el oxígeno; 16.9 oxígeno; 17.9 enzima + oxígeno; 18.9 los fenoles se vuelven marrones; 19.6 general
// 20.55 CORTE cocina: el chef con el limón; 21.5 cara; 22.4 general; 23.5 limón de cerca
// 24.26 exprime el limón sobre la mitad fresca; 24.9 detalle; 25.35 CORTE a la célula (enzima dormida); 26.4 gotas
// 27.0  CORTE cocina: vitamina C; 28.0 detalle; 28.8 comparación marrón vs blanca
// 29.7  CORTE laboratorio: científico con las dos mitades; 30.9 mesada; 31.9 Arctic de cerca
// 32.95 cara del científico; 33.7 la palanca; 34.5 el tablero de enzimas; 35.6 primer plano; 36.5 general
// 37.0  CORTE cocina: el chef se encoge de hombros; 38.1 mitades; 39.2 final: manzana entera y cuchillo en alto (loop)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, lamp } from '/lib/decor.js';

const k = await setup('manzana');
const { scene, c, at, END, sfx, tag, BIG } = k;
const CX = 40, LX = 80;
const T = { a: V(0, 0, 0), b: V(0, 0, 0), d: V(0, 0, 0), head: V(0, 0, 0), sci: V(0, 0, 0), hand: V(0, 0, 0), q: V(0, 0, 0) };
const easeIO = u => u * u * (3 - 2 * u);
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
const rr = (hw, hh, r, n = 5) => { const pts = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, PI * 1.5]]) for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * PI / 2; pts.push([sx * (hw - r) + Math.cos(a) * r, sy * (hh - r) + Math.sin(a) * r]); } return pts; };
const ORANGE = new THREE.Color(0xff9a3a), BROWN = new THREE.Color(0x8a5226), GREEN = new THREE.Color(0x59c36a), GRAY = new THREE.Color(0x9aa89c);

// ---------- tiempos ----------
const marronT = at('marron', 0), pudT = at('pudriendo', 0);
const escT = at('escondido', c[1]), cuchi2T = at('cuchillo', c[1]);
const enzT = at('enzima', c[2]), fenT = at('fenoles', c[2]), sepT = at('separados', c[2]);
const cuchT = at('cuchillo', c[3]), rompeT = at('rompe', c[3]), mezT = at('junta', c[3]), fen2T = at('fenoles', c[3]);
const vozImpT = at('y', c[4]), o2T = at('oxigeno', c[4]), enz5T = at('enzima', c[4]), transT = at('transforma', c[4]), pigT = at('pigmentos', c[4]), marT = at('marrones', c[4]);
const penT = at('pero', c[5]), frenT = at('frenarlo', c[5]), cocinaT = at('cocina', c[5]), limonT = at('limon', c[5]);
const jugoT = at('jugo', c[6]), acidoT = at('acido', c[6]), trabT = at('trabaja', c[6]), ademT = at('ademas', c[6]), vitT = at('vitamina', c[6]), antiT = at('antioxidante', c[6]);
const existeT = at('existe', c[7]), oscuT = at('oscurecerse', c[7]), arcticT = at('arctic', c[7]);
const vozImp2T = at('apagaron', c[8]), genT = at('gen', c[8]), enz9T = at('enzima', c[8]), menosT = at('menos', c[8]), cientoT = at('ciento', c[8]);
const asiT = c[9], nopudT = at('pudre', c[9]), soloT = at('solo', c[9]), oxidaT = at('oxida', c[9]);
const CHOP = 0.5;                                             // el cuchillo toca la manzana
const CELL_B0 = 25.35, CELL_B1 = 27.0;                        // la célula dormida durante "la enzima trabaja menos"

// ---------- blob con cara (molécula) ----------
function makeBlob({ color = 0xffd23a, spots = null, lumps = 0 } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const mat = flat(color);
  body.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), mat), 0.07));
  for (let i = 0; i < lumps; i++) { const a = i / lumps * PI * 2 + 0.4; const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 12), flat(color)), 0.1); l.position.set(Math.cos(a) * 0.82, Math.sin(a) * 0.74 + 0.05, -0.2); body.add(l); }
  if (spots) for (const [x, y, s] of spots) { const sp = new THREE.Mesh(new THREE.CircleGeometry(s, 14), basic(spots.color || 0xffa21a)); sp.position.set(x, y, Math.sqrt(Math.max(0.05, 1 - x * x - y * y)) + 0.01); body.add(sp); }
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * 0.36, 0.2, 0.9); body.add(g);
    disc(g, 0.25, INK, 0, 0, 0); disc(g, 0.2, 0xffffff, 0, 0, 0.01);
    const pupil = disc(g, 0.1, INK, 0, 0, 0.02); disc(pupil, 0.3, 0xffffff, 0.3, 0.3, 0.01);
    const bw = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.09), INK); bw.position.set(0, 0.3, 0.02); g.add(bw);
    return { g, pupil, bw, s };
  });
  const mouth = new THREE.Group(); mouth.position.set(0, -0.3, 0.93); body.add(mouth);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 16, PI), INK); smile.rotation.z = PI; smile.position.y = 0.12; mouth.add(smile);
  const frown = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 6, 16, PI), INK); frown.position.y = -0.1; mouth.add(frown);
  const oh = new THREE.Group(); mouth.add(oh); disc(oh, 0.16, INK, 0, 0, 0, 0.2); disc(oh, 0.1, 0x4f1626, 0, -0.01, 0.01, 0.13);
  const open = new THREE.Group(); mouth.add(open); open.add(new THREE.Mesh(new THREE.CircleGeometry(0.26, 18, PI, PI), INK)); { const i = new THREE.Mesh(new THREE.CircleGeometry(0.19, 18, PI, PI), basic(0x4f1626)); i.position.z = 0.01; open.add(i); } open.position.y = 0.1;
  const cheeks = [-1, 1].map(s => disc(body, 0.11, new THREE.MeshBasicMaterial({ color: 0xff5a5a, transparent: true, opacity: 0.4 }), s * 0.6, -0.12, 0.8));
  return {
    root, body, mat,
    pose({ x = 0, y = 0, z = 0, r = 0.3, squash = 1, mood = 'neutral', look = null, t = 0, kk = 0, rz = 0, sleep = 0 }) {
      root.visible = r > 0.004; if (!root.visible) return;
      root.position.set(x, y, z); root.rotation.z = rz; root.scale.setScalar(r);
      const sq = Math.max(squash, 0.4); body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      const bl = Math.max(blinkAt(t, kk), sleep), es = mood === 'surprised' ? 1.2 : 1;
      eyes.forEach(e => {
        e.g.scale.set(es, es * Math.max(1 - 0.9 * bl, 0.1) * (mood === 'angry' ? 0.8 : 1), 1);
        e.bw.visible = mood === 'angry' || mood === 'worried'; e.bw.rotation.z = (mood === 'angry' ? -0.35 : 0.3) * e.s; e.bw.position.y = mood === 'angry' ? 0.27 : 0.34;
        if (look) { T.d.copy(look); root.worldToLocal(T.d); const n = Math.hypot(T.d.x, T.d.y) || 1; e.pupil.position.set(T.d.x / n * 0.07, T.d.y / n * 0.07, 0.02); } else e.pupil.position.set(0, 0, 0.02);
      });
      smile.visible = mood === 'neutral'; frown.visible = mood === 'worried' || mood === 'angry'; oh.visible = mood === 'surprised'; open.visible = mood === 'happy';
      cheeks.forEach(m => { m.visible = mood === 'happy'; });
    },
  };
}

// ---------- manzana (entera y mitades) ----------
function appleTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
  g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill();
  g.fillStyle = '#f0dc9a'; g.beginPath(); g.ellipse(128, 128, 30, 58, 0, 0, 7); g.fill();
  g.fillStyle = '#5a3418'; for (const dy of [-22, 22]) { g.beginPath(); g.ellipse(128, 128 + dy, 8, 14, 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const APPLE_TEX = appleTex();
function makeHalf(r) {
  const root = new THREE.Group(); scene.add(root);
  const tilt = new THREE.Group(); tilt.rotation.x = -0.55; root.add(tilt);
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16, 0, PI), flat(0xd9392b, { side: THREE.DoubleSide })), 0.014); dome.rotation.y = PI; dome.position.z = -0.001; tilt.add(dome);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ map: APPLE_TEX })); cap.position.z = 0.002; tilt.add(cap);
  const over = new THREE.MeshBasicMaterial({ color: 0xa9672b, transparent: true, opacity: 0, depthWrite: false });
  const ov = new THREE.Mesh(new THREE.CircleGeometry(r * 0.93, 32), over); ov.position.z = 0.004; tilt.add(ov);
  for (const dy of [-0.18, 0.18]) { const s = new THREE.Mesh(new THREE.CircleGeometry(r * 0.07, 10), basic(0x3a200e)); s.scale.y = 1.7; s.position.set(0, dy * r * 1.2 + 0.0, 0.006); tilt.add(s); }
  return { root, over };
}
function makeWhole(r) {
  const root = new THREE.Group(); scene.add(root);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), flat(0xd9392b)), 0.016); b.scale.set(1, 0.92, 1); root.add(b);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 8), basic(0x5a3418)); st.position.y = r * 0.92 + 0.02; root.add(st);
  const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), flat(0x4f9a3a)), 0.01); lf.scale.set(1.5, 0.55, 0.5); lf.position.set(0.06, r * 0.92 + 0.05, 0); lf.rotation.z = 0.4; root.add(lf);
  const hl = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), basic(0xff9a8a)); hl.scale.y = 1.6; hl.position.set(-r * 0.45, r * 0.35, r * 0.85); root.add(hl);
  return { root };
}

// ---------- limón ----------
function lemonCapTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
  g.fillStyle = '#f2d230'; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill();
  g.fillStyle = '#fff5b0'; g.beginPath(); g.arc(128, 128, 98, 0, 7); g.fill();
  g.strokeStyle = '#e6c53a'; g.lineWidth = 8; for (let i = 0; i < 8; i++) { const a = i * PI / 4; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const lemon = new THREE.Group(); scene.add(lemon);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), flat(0xf2d230)), 0.014); b.scale.set(1.25, 1, 1); lemon.add(b);
  for (const s of [-1, 1]) { const n = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), flat(0xe6c53a)), 0.008); n.position.set(s * 0.165, 0, 0); lemon.add(n); }
  const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(0x4f9a3a)), 0.01); lf.scale.set(1.6, 0.5, 0.5); lf.position.set(0.0, 0.14, 0); lf.rotation.z = 0.5; lemon.add(lf); }
const lemonHalf = new THREE.Group(); scene.add(lemonHalf);
{ const d = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 12, 0, PI), flat(0xf2d230, { side: THREE.DoubleSide })), 0.012); d.rotation.y = PI; d.position.z = -0.001; lemonHalf.add(d);
  const cp = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), new THREE.MeshBasicMaterial({ map: lemonCapTex() })); cp.position.z = 0.002; lemonHalf.add(cp); lemonHalf.rotation.x = 1.35; }
const DROPS = Array.from({ length: 8 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0xfff08a)), 0.006); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });

// =====================================================================================
// COCINA (x = 0)
// =====================================================================================
surface(scene, tex.planks({ base: '#c9a27a', line: '#9a7650' }, 10, 7), 34, 24, 0, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#f7f1e2', line: '#dcd2bb', n: 6 }, 14, 4), 34, 10, 0, 5, -2.2);
k.plane(scene, 0x4f8f8f, 34, 1.1, 0, 0.55, -2.19); k.plane(scene, INK, 34, 0.06, 0, 1.12, -2.18);
windowPic(scene, 1.5, 1.4, -1.9, 2.7, -2.17, { curtain: '#e0a030' }); windowPic(scene, 1.0, 1.4, 2.2, 2.7, -2.17);
for (const x of [-1.7, 1.7]) lamp(scene, x, -1.5);
block(scene, 0x7a4b2a, -0.5, 1.5, 3.35, 3.45, -1.7, -2.15, 0.014);
[[-0.2, 0xe0a030], [0.2, 0x3f8f6b], [0.6, 0xc8443a], [1.0, 0x3b82c4], [1.3, 0xf2c230]].forEach(([x, col]) => { block(scene, col, x - 0.12, x + 0.12, 3.45, 3.78, -1.85, -2.1, 0.012); block(scene, 0xe9e4d6, x - 0.09, x + 0.09, 3.78, 3.86, -1.9, -2.05, 0.01); });
const hang = [-1.2, 0.4, 1.8].map((x, i) => { const g = new THREE.Group(); g.position.set(x, 4.6, -2.05); scene.add(g); const rod = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.8), INK); rod.position.y = -0.4; g.add(rod); disc(g, 0.26, INK, 0, -1.0, 0); disc(g, 0.22, [0x9aa3ae, 0xc9ced6, 0x8a929c][i], 0, -1.0, 0.01); disc(g, 0.1, 0x6a737d, 0, -1.0, 0.02); return g; });
block(scene, 0xdfe3ea, 1.1, 2.5, 0, 0.82, -1.0, -2.0, 0.02); block(scene, 0x4a505c, 1.15, 2.45, 0.82, 0.86, -1.05, -1.95, 0.012);
const pot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.34, 20), flat(0x9aa3ae)), 0.016); pot.position.set(1.8, 1.05, -1.5); scene.add(pot);
const steam = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(m); return m; });
// frutero con manzanas, en el estante bajo
{ const bowl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.14, 18), flat(0xd9a65a)), 0.014); bowl.position.set(-1.2, 0.84, -1.5); scene.add(bowl);
  block(scene, 0x7a4b2a, -1.65, -0.75, 0, 0.78, -1.2, -1.8, 0.016);
  [[-1.32, 0.96], [-1.1, 0.97], [-1.21, 1.08]].forEach(([x, y], i) => { const a = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), flat(i === 1 ? 0xe0b030 : 0xd9392b)), 0.01); a.position.set(x, y + 0.0, -1.5); scene.add(a); }); }
// mesada y tabla
block(scene, 0x7a4b2a, -2.3, 1.15, 0, 0.7, 0.12, 0.8, 0.018); block(scene, 0x9a6638, -2.36, 1.21, 0.7, 0.76, 0.08, 0.84, 0.016);
block(scene, 0xd9a65a, -0.65, 0.95, 0.76, 0.81, 0.2, 0.72, 0.012);
for (const x of [-1.95, -0.85, 0.25, 1.0]) { block(scene, 0x93603a, x - 0.4, x + 0.4, 0.1, 0.62, 0.8, 0.83, 0.012); block(scene, 0xe9e4d6, x + 0.28, x + 0.34, 0.4, 0.5, 0.83, 0.86, 0.008); }
const OZ = 0.46, OY = 0.81, chefX0 = -0.3, XW = 0.1, XA1 = -0.12, XA2 = 0.28, XB = 0.72;
const chef = makeToon({ shirt: 0xf4f1e8, hair: 0x6b4a2a, hat: { type: 'top', color: 0xffffff, band: 0xf4f1e8 }, mustache: true, detail: ['apron', 'buttons'], trim: 0x3b82c4 }); scene.add(chef.root);
const knife = new THREE.Group(); scene.add(knife);
block(knife, 0x3a2a1f, -0.03, 0.03, 0.0, 0.17, 0.03, -0.03, 0.012); block(knife, 0xaab4c0, -0.04, 0.04, -0.36, 0.0, 0.016, -0.016, 0.012); block(knife, 0xe9eef3, -0.04, 0.0, -0.36, -0.1, 0.02, -0.02, 0.0);
const whole = makeWhole(0.2), hA1 = makeHalf(0.2), hA2 = makeHalf(0.2), hB = makeHalf(0.2);
const vitC = makeBlob({ color: 0xffb02a, spots: Object.assign([[-0.4, -0.35, 0.15], [0.45, -0.2, 0.11]], { color: 0xff8a1a }) });
const vitGlyph = k.glyph('C', '#fff6b0', 0.4);
const sparks = [0, 1, 2, 3, 4].map(() => k.glyph('✦', '#fff1a8', 0.3));
const qMark = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.5);

// =====================================================================================
// ADENTRO DE LA CÉLULA (x = 40)
// =====================================================================================
picture(scene, 12, 9, CX, 1.2, -1.6, (g, W, H) => {
  g.fillStyle = '#fbe9b8'; g.fillRect(0, 0, W, H);
  const cell = (x, y, w, h, col) => { g.fillStyle = '#1e1428'; g.beginPath(); g.roundRect(x - 8, y - 8, w + 16, h + 16, 40); g.fill(); g.fillStyle = '#9fd47a'; g.beginPath(); g.roundRect(x - 2, y - 2, w + 4, h + 4, 36); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(x + 10, y + 10, w - 20, h - 20, 28); g.fill(); g.fillStyle = '#e9a3c4'; g.beginPath(); g.arc(x + w * 0.7, y + h * 0.7, 14, 0, 7); g.fill(); };
  const cw = W / 4, ch = H / 3.4;
  for (let j = -1; j < 4; j++) for (let i = -1; i < 5; i++) cell(i * cw + (j % 2 ? cw / 2 : 0) + 6, j * ch + 6, cw - 12, ch - 12, ['#fffbe8', '#fff3c9', '#fffdf2'][(i + j + 9) % 3]);
}, 1024);
const cell = new THREE.Group(); cell.position.set(CX, 1.2, 0); scene.add(cell);
{ const o = k.poly(cell, rr(1.06, 1.42, 0.3), 0x6dbb58, 0.07); o.position.z = 0.02;
  const i = k.poly(cell, rr(0.94, 1.3, 0.24), 0xfff3cf, 0.04); i.position.z = 0.03;
  const v = k.poly(cell, rr(0.42, 1.12, 0.2), 0xffe0a0, 0.035); v.position.set(-0.5, 0, 0.04);
  const nuc = k.poly(cell, rr(0.2, 0.17, 0.08), 0xe9a3c4, 0.03); nuc.position.set(0.58, 1.0, 0.04);
  for (let n = 0; n < 5; n++) disc(cell, 0.028, 0xd9b84a, -0.82 + n * 0.17, -1.2, 0.05); }
const divider = new THREE.Group(); divider.position.set(0, 0, 0.06); cell.add(divider);
{ k.poly(divider, [[-0.06, -1.15], [0.06, -1.15], [0.06, 1.15], [-0.06, 1.15]], 0xc07a3a, 0.03); for (let i = 0; i < 9; i++) k.plane(divider, 0x7a4b2a, 0.12, 0.02, 0, -1.0 + i * 0.25, 0.01); }
const shards = Array.from({ length: 7 }, () => { const g = k.poly(scene, [[-0.07, -0.05], [0.08, -0.04], [0.05, 0.09], [-0.06, 0.07]], 0xc07a3a, 0.025); g.visible = false; return g; });
const bigKnife = new THREE.Group(); scene.add(bigKnife);
{ k.poly(bigKnife, [[-0.34, 0], [0.34, 0], [0.34, 2.7], [-0.34, 2.9]].map(([x, y]) => [x, y - 2.7]), 0xdfe3ea, 0.05);
  k.plane(bigKnife, 0xf4f6f9, 0.08, 2.5, -0.18, -1.3 + 1.2, 0.01);
  block(bigKnife, 0x3a2a1f, -0.2, 0.2, 2.2, 3.8, 0.1, -0.1, 0.02); for (const y of [2.5, 3.1, 3.55]) disc(bigKnife, 0.04, 0xc9ced6, 0, y, 0.11); }
const phen = [0, 1, 2].map(() => makeBlob({ color: 0xff9a3a, spots: Object.assign([[-0.35, -0.35, 0.16], [0.45, -0.2, 0.12]], { color: 0xd9701a }) }));
const enz = makeBlob({ color: 0x59c36a, spots: Object.assign([[0.4, -0.4, 0.15], [-0.5, -0.2, 0.1]], { color: 0x3f9f50 }) });
const oxy = [0, 1, 2].map(() => makeBlob({ color: 0x7cc4f0, spots: Object.assign([[-0.4, -0.3, 0.14]], { color: 0x4a9ad8 }) }));
const zC = [0, 1].map(() => k.glyph('Z', '#cfeaf7', 0.34));
const sparkC = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.34));

// =====================================================================================
// LABORATORIO (x = 80)
// =====================================================================================
surface(scene, tex.tiles({ base: '#e1edf3', line: '#bcd0db', n: 6 }, 14, 4), 34, 10, LX, 5, -2.2);
surface(scene, tex.tiles({ base: '#aeb8c2', line: '#8995a1', n: 3 }, 14, 10), 34, 24, LX, 0.001, 0, true);
k.plane(scene, 0x5a86b8, 34, 0.9, LX, 0.45, -2.19); k.plane(scene, INK, 34, 0.06, LX, 0.92, -2.18);
windowPic(scene, 1.4, 1.2, LX - 2.0, 2.5, -2.17); windowPic(scene, 1.0, 1.2, LX + 2.3, 2.5, -2.17);
block(scene, 0xdfe3ea, LX - 2.3, LX + 1.2, 0, 0.7, 0.12, 0.8, 0.018); block(scene, 0x5d6772, LX - 2.36, LX + 1.26, 0.7, 0.76, 0.08, 0.84, 0.016);
// frascos de colores en un estante, con burbujas
block(scene, 0x7a4b2a, LX - 2.4, LX - 0.7, 3.3, 3.38, -1.7, -2.15, 0.014);
const flaskBubbles = [];
[[-2.2, 0x7cd6a0], [-1.8, 0xf08a8a], [-1.4, 0x8ab6f0], [-1.0, 0xf2d84a]].forEach(([x, col], i) => {
  const fl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 14), flat(col)), 0.012); fl.position.set(LX + x, 3.53, -1.9); scene.add(fl);
  const ne = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10), flat(0xcfeaf7)), 0.01); ne.position.set(LX + x, 3.74, -1.9); scene.add(ne);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), basic(0xffffff)); scene.add(b); flaskBubbles.push({ b, x: LX + x, i });
});
// póster con ADN
picture(scene, 0.95, 1.2, LX - 2.4 + 5.4, 1.9, -2.15, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f1e8'; g.fillRect(8, 8, W - 16, H - 16);
  for (let i = 0; i < 14; i++) { const y = 20 + i * (H - 40) / 13, x1 = W / 2 + Math.sin(i * 0.9) * W * 0.28, x2 = W / 2 - Math.sin(i * 0.9) * W * 0.28; g.strokeStyle = '#8f99a5'; g.lineWidth = 5; g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke(); g.fillStyle = '#d9392b'; g.beginPath(); g.arc(x1, y, 9, 0, 7); g.fill(); g.fillStyle = '#3b82c4'; g.beginPath(); g.arc(x2, y, 9, 0, 7); g.fill(); }
}, 256);
// tablero con las enzimas (arriba, en la pared)
const panel = block(scene, 0x23262d, LX - 1.0, LX + 1.0, 2.25, 3.05, -1.95, -2.1, 0.02);
const gauge = Array.from({ length: 10 }, () => makeBlob({ color: 0x59c36a, spots: Object.assign([[0.4, -0.4, 0.15]], { color: 0x3f9f50 }) }));
const zG = Array.from({ length: 9 }, () => k.glyph('Z', '#cfeaf7', 0.2));
const sci = makeToon({ shirt: 0xf4f1e8, hair: 0x23262d, detail: ['collar', 'buttons'], trim: 0x3b82c4 }); scene.add(sci.root);
const hL1 = makeHalf(0.2), hL2 = makeHalf(0.2);
const SXN = LX - 0.4, SXL = LX + 0.15, LEVX = LX + 0.62, LEVY = 0.84;
const lever = new THREE.Group(); lever.position.set(LEVX, LEVY, OZ); scene.add(lever);
block(lever, 0x5d6772, -0.12, 0.12, -0.05, 0.03, 0.1, -0.1, 0.012);
const stick = new THREE.Group(); lever.add(stick); { const r = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), flat(0xc9ced6)), 0.008); r.position.y = 0.15; stick.add(r); const kn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), flat(0xd63c3c)), 0.01); kn.position.y = 0.32; stick.add(kn); }
const lamp1 = disc(lever, 0.04, new THREE.MeshBasicMaterial({ color: 0x59c36a }), -0.07, 0.0, 0.1);

// ---------- ayudas de pose ----------
function placeHalf(h, x, y, z, brown, s = 1) { h.root.visible = s > 0.01; if (!h.root.visible) return; h.root.position.set(x, y, z); h.root.scale.setScalar(s); h.over.opacity = brown; }
const smooth = (t, a, b) => easeIO(clamp01((t - a) / (b - a)));
const brownA = t => 0.06 + 0.78 * smooth(t, 0.7, 4.6);              // la mitad que se oxida (se acelera: pasan unos minutos)
const slideX = t => chefX0 + 0.55 * smooth(t, c[5] + 0.0, c[5] + 0.55) - 0.55 * smooth(t, 38.9, 39.5);
function chefPose(t) {
  const inK = t < c[2] || (t >= c[5] && t < CELL_B0) || (t >= CELL_B1 && t < c[7]) || t >= c[9];
  chef.root.visible = inK; knife.visible = false; lemon.visible = false; lemonHalf.visible = false; DROPS.forEach(d => { d.visible = false; });
  if (!inK) return;
  const x = slideX(t), mv = (t > c[5] && t < c[5] + 0.6) || (t > 38.9 && t < 39.55);
  let handR, handL = V(x - 0.4, 0.92, OZ + 0.04), wR = 1, wL = 1, mood = 'neutral', keys = null, lean = 0, tilt = 0, face = 0.12, y = 0;
  if (t < c[2]) {                                                   // corta la manzana y la mira
    knife.visible = true;
    const dn = smooth(t, CHOP - 0.2, CHOP), up = smooth(t, CHOP + 0.12, CHOP + 0.7);
    handR = t < 1.2 ? V(XW + 0.02, lerp(1.4, 1.2, dn), OZ) : V(XW + 0.5, 1.12 + 0.03 * Math.sin(t * 5), OZ + 0.1);
    if (t >= CHOP + 0.12 && t < 1.2) handR.y = lerp(1.2, 1.4, up);
    handL = V(XA1 - 0.3, 0.92, OZ + 0.05);
    keys = [[0, 'neutral'], [CHOP + 0.3, 'surprised'], [pudT - 0.6, 'worried'], [escT, 'sly']];
    tilt = 0.14 * Math.sin(t * 9) * win(t, pudT - 0.3, pudT + 0.9, 0.2);
    if (t >= escT) { handR = V(XA1 + 0.2, 1.1, OZ + 0.15); handL = V(XA1 - 0.35, 1.0, OZ + 0.1); }
  } else if (t < CELL_B0) {                                         // f6 y f7: el limón
    const lem = popIn(t, c[5] + 0.3, END + 5), sq = win(t, jugoT - 0.5, CELL_B0, 0.3);
    lemon.visible = t < jugoT - 0.2 && lem > 0.01; lemonHalf.visible = t >= jugoT - 0.2;
    const raise = win(t, limonT - 0.5, jugoT - 0.4, 0.25);
    handR = t < jugoT - 0.3 ? V(x + 0.5, lerp(1.2, 1.38, raise), OZ - 0.05) : V(XB - 0.02, 1.2 + 0.03 * Math.sin(t * 14), OZ + 0.08);
    handL = t < jugoT - 0.3 ? V(x - 0.4, 0.95, OZ + 0.1) : V(XB - 0.3, 1.0, OZ + 0.2);
    keys = [[c[5], 'neutral'], [penT + 0.2, 'happy'], [jugoT, 'happy']]; lean = 0.08 * sq; y = hop(t, limonT, 0.12, 0.4);
  } else if (t < c[7]) {                                            // f7 (segunda parte): vitamina C
    handR = V(XB - 0.1, 1.3, OZ + 0.15); handL = V(XB - 0.4, 1.12, OZ + 0.1);
    lemonHalf.visible = t < ademT;
    keys = [[CELL_B1, 'happy']];
    if (t >= antiT) { handR = V(XB + 0.0, 1.45, OZ + 0.1); wR = 1; }
  } else {                                                          // f10: se encoge de hombros
    knife.visible = t >= 39.5;
    const shrug = win(t, asiT + 0.2, asiT + 1.3, 0.25);
    handR = t >= 39.5 ? V(XW + 0.05, lerp(1.1, 1.4, smooth(t, 39.55, 40.1)), OZ) : V(x + 0.45, 1.0 + 0.45 * shrug, OZ + 0.2);
    handL = t >= 39.5 ? V(XA1 - 0.3, 0.92, OZ + 0.05) : V(x - 0.45, 1.0 + 0.45 * shrug, OZ + 0.2);
    keys = [[asiT, 'sly'], [nopudT - 0.3, 'happy'], [oxidaT + 0.3, 'neutral']]; tilt = 0.12 * Math.sin(t * 6) * shrug;
  }
  const mk = keys ? moodAt(t, keys) : { mood };
  chef.pose(alive({ x, z: -0.25, face, lean, tilt, y, squash: breathe(t), blink: blinkAt(t, 0.3), look: V(0.2, 1.3, 3.2), handR, wR, handL, wL, walk: mv ? 1 : 0, phase: x * 2.2, ...mk }, t, 0.6));
  chef.head.getWorldPosition(T.head);
  if (knife.visible) { chef.hand(1, knife.position); knife.position.y += 0.02; }
  if (lemon.visible) { chef.hand(1, lemon.position); lemon.position.y += 0.11; lemon.position.z += 0.04; lemon.scale.setScalar(Math.max(popIn(t, c[5] + 0.3, END + 5), 0.001)); lemon.rotation.z = 0.2 * Math.sin(t * 3); }
  if (lemonHalf.visible) { chef.hand(1, lemonHalf.position); lemonHalf.position.y += 0.12; lemonHalf.position.z += 0.03; lemonHalf.rotation.z = 0.1 * Math.sin(t * 22) * win(t, jugoT - 0.2, CELL_B0 + 2, 0.2); }
}
function fruitPose(t) {
  const kit = t < c[2] || (t >= c[5] && t < CELL_B0) || (t >= CELL_B1 && t < c[7]) || t >= c[9];
  whole.root.visible = false; [hA1, hA2, hB].forEach(h => { h.root.visible = false; });
  if (!kit) return;
  const split = t >= CHOP, fin = t >= 39.6;
  if (t < CHOP + 0.02 || fin) { whole.root.visible = true; whole.root.position.set(XW, OY + 0.18, OZ); const pp = fin ? popIn(t, 39.6, END + 4) : 1; whole.root.scale.setScalar(Math.max(pp, 0.001)); }
  const gone = fin ? 1 - prog(t, 39.35, 39.6) : 1;
  if (split && gone > 0.01) {
    const pop = back(lin(t, CHOP, CHOP + 0.3)), br = brownA(t), s = gone;
    placeHalf(hA1, lerp(XW, XA1, pop), OY + 0.1 + hop(t, CHOP + 0.02, 0.12, 0.35) , OZ + 0.02, br, s);
    placeHalf(hA2, lerp(XW, XA2, pop), OY + 0.1 + hop(t, CHOP + 0.05, 0.1, 0.35), OZ + 0.02, br * 0.97, s);
    const bShow = t >= jugoT - 0.5 && gone > 0.01;
    if (bShow) placeHalf(hB, XB, OY + 0.1 + 0.05 * (1 - back(lin(t, jugoT - 0.5, jugoT - 0.1))), OZ + 0.02, 0.0, Math.max(popIn(t, jugoT - 0.5, END + 5), 0.001) * gone);
  }
  // gotas de limón sobre la mitad fresca
  DROPS.forEach((d, i) => {
    const t0 = jugoT + 0.05 + i * 0.13, u = (t - t0) / 0.55; if (u < 0 || u > 1 || t > ademT || !(t < CELL_B0 || t >= CELL_B1)) return;
    d.visible = true; d.position.set(XB - 0.04 + 0.1 * Math.sin(i * 2.3), 1.12 - (1.12 - OY - 0.2) * u * u, OZ + 0.1); d.scale.set(1, 1.4, 1);
  });
  // chispitas de "antioxidante" sobre la mitad blanca
  sparks.forEach((m, i) => { const kk = t >= antiT && t < c[7] ? popIn(t, antiT + 0.08 * i, antiT + 1.3) : 0; k.glyphAt(m, T.a.set(XB, OY + 0.3, OZ), [-0.2, 0.2, 0.0, -0.3, 0.28][i], [0.05, 0.12, 0.3, 0.3, 0.3][i], kk, t * 2 + i); });
  // vitamina C
  const vc = t >= CELL_B1 + 0.15 && t < c[7] ? popIn(t, ademT + 0.0, c[7] - 0.05) : 0;
  vitC.pose({ x: XB + 0.02 + 0.03 * Math.sin(t * 2), y: 1.4 + 0.05 * Math.sin(t * 4) + hop(t, vitT, 0.12, 0.4), z: OZ + 0.15, r: 0.17 * vc, squash: settle(t, vitT, 0.15), t, kk: 1, mood: 'happy', look: V(XB, OY, 3) });
  k.glyphAt(vitGlyph, T.b.set(XB + 0.02, 1.4, OZ + 0.15), 0.0, 0.3, vc > 0.01 ? vc : 0, 0.12 * Math.sin(t * 5));
  // pregunta sobre las mitades
  k.glyphAt(qMark, T.a.set(XA1 + 0.35, OY + 0.4, OZ), 0.1, 0.25, popIn(t, escT - 0.3, c[2] - 0.15), 0.15 * Math.sin(t * 6));
  k.glyphAt(bang, T.a.set(XA1 + 0.1, OY + 0.7, OZ), 0.0, 0.5, popIn(t, pudT - 0.1, pudT + 1.0), 0.1 * Math.sin(t * 9));
  steam.forEach((m, i) => { const u = ((t * 0.5 + i / 5) % 1); m.position.set(1.8 + 0.12 * Math.sin(u * 7 + i), 1.3 + 0.9 * u, -1.5); m.scale.setScalar(0.1 + 0.16 * u); m.material.opacity = 0.7 * (1 - u); });
  hang.forEach((g, i) => { g.rotation.z = 0.06 * Math.sin(t * 1.6 + i * 1.7); });
}

// ---------- la célula ----------
function poseCell(t) {
  const w1 = t >= c[2] && t < c[5], w2 = t >= CELL_B0 && t < CELL_B1, on = w1 || w2;
  [...phen, enz, ...oxy].forEach(b => b.pose({ r: 0 })); shards.forEach(s => { s.visible = false; }); bigKnife.visible = false;
  zC.forEach(z => { z.visible = false; }); sparkC.forEach(z => { z.visible = false; });
  divider.visible = false; cell.visible = on;
  if (!on) return;
  const cx = CX, cy = 1.2, brk = rompeT + 0.05;
  const home = [[-0.62, 0.62], [-0.3, 0.05], [-0.62, -0.62]];
  const ring = [[-0.45, 0.5], [-0.5, -0.4], [0.5, 0.35]];          // alrededor de la enzima, ya mezcladas
  const E0 = [cx + 0.55, cy - 0.1], E1 = [cx + 0.0, cy - 0.1];
  if (w1) {
    const kin = lin(t, cuchT - 0.15, brk), kout = prog(t, brk + 0.6, brk + 1.1);
    bigKnife.visible = t >= cuchT - 0.4 && t < brk + 1.2; bigKnife.position.set(cx, lerp(6.8, 1.0, kin * kin) + 3 * kout * kout, 0.3);
    const broke = t >= brk; divider.visible = !broke; if (!broke) divider.position.x = 0.012 * Math.sin(t * 40) * win(t, brk - 0.4, brk, 0.1);
    shards.forEach((s, i) => { const u = (t - brk) / 0.9; s.visible = broke && u < 1; const a = (i / 7) * PI * 2; s.position.set(cx + 0.05 * Math.cos(a) + 0.5 * Math.cos(a) * u, cy + 0.3 * (i - 3) / 3 + 0.4 * Math.sin(a) * u - 0.9 * u * u, 0.25); s.rotation.z = u * 8 * (i % 2 ? 1 : -1); s.scale.setScalar(1 - 0.5 * u); });
    divider.visible = !broke || false;
    const mx = smooth(t, mezT - 0.45, mezT + 0.9), br = prog(t, transT, pigT + 0.5);
    const ex = lerp(E0[0], E1[0], mx) + 0.04 * Math.sin(t * 2), ey = lerp(E0[1], E1[1], mx) + 0.04 * Math.cos(t * 1.7);
    phen.forEach((b, i) => {
      const x = lerp(cx + home[i][0] + 0.05 * Math.sin(t * 2.2 + i * 2), cx + ring[i][0], mx) , y = lerp(cy + home[i][1] + 0.05 * Math.cos(t * 1.9 + i), cy + ring[i][1], mx) + 0.04 * Math.sin(t * 7 + i);
      b.mat.color.copy(ORANGE).lerp(BROWN, br);
      b.pose({ x, y, z: 0.2, r: (0.23 + 0.05 * br) * popIn(t, c[2] + 0.1 + 0.12 * i, END), squash: settle(t, c[2] + 0.3 + 0.1 * i, 0.15) * (1 + 0.05 * Math.sin(t * 3 + i)) * (1 - 0.1 * win(t, brk, brk + 0.5, 0.2)), t, kk: i * 0.8,
        mood: t < brk ? 'neutral' : t < transT ? 'surprised' : 'worried', look: V(0, 1.2, 3) });
    });
    enz.mat.color.copy(GREEN);
    enz.pose({ x: ex, y: ey, z: 0.25, r: 0.32 * popIn(t, c[2] + 0.05, END), squash: settle(t, c[2] + 0.25, 0.15) * (1 + 0.04 * Math.sin(t * 3)) * (1 + 0.1 * win(t, transT - 0.1, transT + 0.7, 0.2)), t, kk: 1.1, mood: t < brk ? 'neutral' : t < transT ? 'happy' : 'happy', look: V(cx - 1, cy, 3) });
    oxy.forEach((b, i) => {
      const s = o2T - 0.1 + 0.12 * i, e = easeIO(clamp01((t - s) / 1.0)), tg = [cx + ring[i][0] + 0.03, cy + ring[i][1] + 0.46];
      const px = lerp(cx + [0.2, -0.2, 0.5][i], tg[0], e), py = lerp(cy + 2.1 + 0.2 * i, tg[1], e);
      b.pose({ x: px + 0.04 * Math.sin(t * 6 + i), y: py + 0.03 * Math.cos(t * 5 + i), z: 0.45, r: 0.15 * clamp01((t - s) * 5) * (1 - prog(t, transT + 0.1, transT + 0.75)), t, kk: i * 0.6, mood: 'happy', look: V(cx, cy, 3), squash: 1 + 0.06 * Math.sin(t * 8 + i) });
    });
    sparkC.forEach((m, i) => { const kk = popIn(t, transT + 0.05 * i, transT + 1.0); if (t < transT - 0.1 || t > transT + 1.4) return; k.glyphAt(m, T.a.set(cx + ring[i % 3][0], cy + ring[i % 3][1], 0.5), [0.25, -0.25, 0.3, -0.1][i], [0.3, 0.35, -0.3, 0.55][i], kk, t * 2 + i); });
  } else {                                                         // célula con jugo de limón: la enzima se duerme
    divider.visible = false;
    const sl = smooth(t, CELL_B0 + 0.5, CELL_B1 - 0.3);
    phen.forEach((b, i) => { b.mat.color.copy(ORANGE); b.pose({ x: cx + ring[i][0], y: cy + ring[i][1] + 0.03 * Math.sin(t * 2 + i), z: 0.2, r: 0.23 * popIn(t, CELL_B0 - 0.1, END), t, kk: i * 0.8, mood: 'happy', look: V(0, 1.2, 3) }); });
    enz.mat.color.copy(GREEN).lerp(GRAY, sl);
    enz.pose({ x: cx + 0.0, y: cy - 0.1 + 0.02 * Math.sin(t * 1.5), z: 0.25, r: 0.32 * popIn(t, CELL_B0 - 0.1, END), t, kk: 1.1, mood: sl > 0.5 ? 'neutral' : 'worried', sleep: sl, squash: 1 + 0.03 * Math.sin(t * 1.5), look: V(cx, cy + 1, 3) });
    zC.forEach((z, i) => { const kk = sl > 0.5 ? popIn(t, CELL_B0 + 1.0 + 0.4 * i, CELL_B1) : 0; const u = ((t * 0.8 + i * 0.5) % 1); k.glyphAt(z, T.a.set(cx + 0.35, cy + 0.25, 0.6), 0.1 * i + 0.1 * u, 0.3 * u + 0.12 * i, kk, 0.2 * Math.sin(t * 3 + i)); });
    DROPS.forEach((d, i) => { const t0 = CELL_B0 + 0.05 + i * 0.19, per = 0.95, u = ((t - t0) % per + per) % per / per; if (t < t0) return; d.visible = true; d.position.set(cx - 0.8 + 0.23 * i + 0.08 * Math.sin(i * 1.7), cy + 1.5 - 2.5 * u * u, 0.5); d.scale.set(2.2, 3.1, 2.2); });
  }
}

// ---------- laboratorio ----------
function poseLab(t) {
  const on = t >= c[7] && t < c[9];
  sci.root.visible = on; [hL1, hL2].forEach(h => { h.root.visible = false; }); gauge.forEach(b => b.pose({ r: 0 })); zG.forEach(z => { z.visible = false; });
  lever.visible = on; if (!on) panel.visible = false;
  flaskBubbles.forEach(f => { const u = ((t * 0.6 + f.i * 0.27) % 1); f.b.visible = on; f.b.position.set(f.x + 0.04 * Math.sin(u * 9 + f.i), 3.45 + 0.4 * u, -1.88); f.b.scale.setScalar(0.5 + 0.7 * (1 - u)); });
  if (!on) return;
  const x = lerp(SXN, SXL, smooth(t, c[8] - 0.15, c[8] + 0.4)), moving = t > c[8] - 0.15 && t < c[8] + 0.5;
  const pull = smooth(t, vozImp2T - 0.15, vozImp2T + 0.25);
  stick.rotation.z = lerp(0.5, -0.5, pull); lamp1.material.color.set(pull > 0.5 ? 0xd63c3c : 0x59c36a);
  // manzanas sobre la mesada
  placeHalf(hL1, LX - 0.78, OY + 0.1, OZ + 0.02, 0.85, Math.max(popIn(t, c[7] - 0.05, END + 5), 0.001));
  placeHalf(hL2, LX - 0.3, OY + 0.1, OZ + 0.02, 0.0, Math.max(popIn(t, c[7] + 0.1, END + 5), 0.001));
  let handR, handL = V(x - 0.4, 1.0, OZ), mood = 'neutral', keys;
  if (t < c[8]) {
    const show = win(t, existeT - 0.1, c[8] - 0.1, 0.3);
    handR = V(LX - 0.3, lerp(1.0, 1.22, show), OZ + 0.15); keys = [[c[7], 'surprised'], [existeT + 0.3, 'happy']];
  } else {
    const lv = T.q.set(LEVX + 0.18 * Math.sin(stick.rotation.z) * 0, LEVY + 0.3, OZ); lv.x = LEVX - 0.3 * Math.sin(stick.rotation.z) * 0.5 + 0.0; lv.y = LEVY + 0.3 * Math.cos(stick.rotation.z) + 0.04; lv.z = OZ + 0.05;
    handR = t < vozImp2T + 0.4 ? V(lv.x, lv.y, lv.z) : V(x + 0.3, 1.1, OZ + 0.15);
    handL = t > menosT - 0.3 ? V(x - 0.45, 1.5, OZ + 0.2) : V(x - 0.4, 1.0, OZ);
    keys = [[c[8], 'surprised'], [vozImp2T + 0.3, 'angry'], [enz9T + 0.4, 'happy']];
  }
  sci.pose(alive({ x, z: -0.25, face: 0.15, squash: breathe(t), blink: blinkAt(t, 0.9), look: V(0.0, 1.3, 3.2), handR, wR: 1, handL, wL: 1, walk: moving ? 1 : 0, phase: x * 2.2, lean: 0.1 * win(t, vozImp2T - 0.2, vozImp2T + 0.5, 0.15), ...moodAt(t, keys) }, t, 2.2));
  sci.head.getWorldPosition(T.sci);
  // tablero de enzimas (aparece al apagarlas)
  const show = t >= vozImp2T + 0.2; panel.visible = t >= vozImp2T + 0.1;
  gauge.forEach((b, i) => {
    const gx = LX - 0.6 + (i % 5) * 0.3, gy = i < 5 ? 2.85 : 2.5;
    const sleepAt = enz9T + 0.1 + 0.1 * i, sl = i < 9 ? smooth(t, sleepAt, sleepAt + 0.3) : 0;
    b.mat.color.copy(GREEN).lerp(GRAY, sl);
    b.pose({ x: gx, y: gy + 0.02 * Math.sin(t * 3 + i) * (1 - sl), z: -1.85, r: 0.12 * (i === 9 ? 1 - 0.45 * smooth(t, enz9T + 0.8, enz9T + 1.3) : 1) * popIn(t, vozImp2T + 0.2 + 0.04 * i, END + 5), squash: settle(t, sleepAt, 0.1), t, kk: i * 0.5, mood: sl > 0.5 ? 'neutral' : 'happy', sleep: sl, look: V(LX, 2.5, 3) });
    if (i < 9) { const kk = sl > 0.9 ? popIn(t, sleepAt + 0.3, END) : 0; const u = ((t * 0.7 + i * 0.37) % 1); k.glyphAt(zG[i], T.a.set(gx, gy, -1.8), 0.1 + 0.06 * u, 0.14 + 0.14 * u, show ? kk : 0, 0.2 * Math.sin(t * 3 + i)); }
  });
}

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [-0.1, 1.5, 3.9], look: [-0.1, 1.45, 0] },
  { t: 0.6, pos: [-0.05, 1.5, 3.6], look: [-0.05, 1.4, 0] },
  { t: 1.45, pos: [0.0, 1.5, 3.7], look: [0.0, 1.35, 0] },
  { t: 2.75, pos: [chefX0 + 0.05, 1.7, 3.4], look: [chefX0, 1.65, 0] },
  { t: c[1], pos: [0.0, 1.5, 5.4], look: [0.0, 1.15, 0] },
  { t: 5.3, pos: [XA1 + 0.15, 1.3, 3.3], look: [XA1 + 0.15, 1.1, 0] },
  { t: 6.5, pos: [XA1 + 0.15, 1.3, 3.5], look: [XA1 + 0.15, 1.15, 0] },
  { t: c[2], pos: [CX, 1.2, 6.6], look: [CX, 1.2, 0], cut: true },
  { t: enzT - 0.2, pos: [CX - 0.05, 1.2, 5.4], look: [CX - 0.05, 1.15, 0] },
  { t: fenT - 0.3, pos: [CX - 0.4, 1.2, 4.7], look: [CX - 0.4, 1.15, 0] },
  { t: sepT - 0.3, pos: [CX, 1.45, 7.2], look: [CX, 1.4, 0] },
  { t: c[3], pos: [CX, 2.2, 8.2], look: [CX, 2.2, 0] },
  { t: rompeT - 0.45, pos: [CX, 1.6, 5.8], look: [CX, 1.4, 0], glide: true },
  { t: rompeT + 0.45, pos: [CX, 1.4, 5.8], look: [CX, 1.4, 0] },
  { t: mezT - 0.4, pos: [CX, 1.3, 5.2], look: [CX, 1.2, 0] },
  { t: fen2T - 0.1, pos: [CX - 0.1, 1.2, 4.6], look: [CX - 0.1, 1.15, 0] },
  { t: c[4], pos: [CX, 1.4, 6.6], look: [CX, 1.4, 0] },
  { t: o2T - 0.1, pos: [CX, 1.7, 5.5], look: [CX, 1.6, 0] },
  { t: enz5T - 0.1, pos: [CX, 1.3, 5.2], look: [CX, 1.15, 0] },
  { t: transT - 0.1, pos: [CX, 1.2, 5.4], look: [CX, 1.15, 0] },
  { t: marT - 0.2, pos: [CX, 1.4, 6.2], look: [CX, 1.4, 0] },
  { t: c[5], pos: [0.2, 1.4, 4.4], look: [0.2, 1.2, 0], cut: true },
  { t: frenT - 0.2, pos: [0.3, 1.85, 3.4], look: [0.25, 1.8, 0] },
  { t: cocinaT - 0.2, pos: [0.35, 1.3, 4.6], look: [0.35, 1.2, 0] },
  { t: limonT - 0.35, pos: [0.4, 1.5, 3.2], look: [0.4, 1.4, 0] },
  { t: c[6], pos: [0.5, 1.25, 3.5], look: [0.5, 1.0, 0] },
  { t: acidoT - 0.2, pos: [0.5, 1.35, 3.4], look: [0.5, 1.15, 0] },
  { t: CELL_B0, pos: [CX, 1.3, 5.8], look: [CX, 1.2, 0], cut: true },
  { t: 26.4, pos: [CX + 0.1, 1.2, 4.0], look: [CX + 0.1, 1.1, 0] },
  { t: CELL_B1, pos: [0.4, 1.35, 3.9], look: [0.4, 1.2, 0], cut: true },
  { t: vitT - 0.15, pos: [0.5, 1.45, 3.4], look: [0.5, 1.35, 0] },
  { t: antiT - 0.3, pos: [0.25, 1.3, 4.6], look: [0.25, 1.15, 0] },
  { t: c[7], pos: [LX - 0.2, 1.5, 6.0], look: [LX - 0.2, 1.2, 0], cut: true },
  { t: 30.9, pos: [LX - 0.5, 1.15, 3.4], look: [LX - 0.5, 1.0, 0] },
  { t: arcticT - 0.3, pos: [LX - 0.3, 1.1, 2.7], look: [LX - 0.3, 1.0, 0] },
  { t: c[8], pos: [LX - 0.4, 1.7, 4.0], look: [LX - 0.4, 1.6, 0] },
  { t: vozImp2T - 0.1, pos: [LX + 0.3, 1.1, 3.3], look: [LX + 0.3, 1.0, 0] },
  { t: enz9T - 0.4, pos: [LX, 2.2, 6.4], look: [LX, 2.3, 0] },
  { t: menosT - 0.3, pos: [LX, 2.85, 3.3], look: [LX, 2.85, 0] },
  { t: 36.4, pos: [LX, 1.7, 7.4], look: [LX, 1.7, 0] },
  { t: c[9], pos: [0.25, 1.4, 4.4], look: [0.25, 1.2, 0], cut: true },
  { t: 38.1, pos: [0.3, 1.3, 3.3], look: [0.3, 1.1, 0] },
  { t: 39.2, pos: [0.0, 1.35, 4.2], look: [0.0, 1.15, 0] },
]);

// ---------- carteles ----------
tag({ text: '¿Por qué marrón?', big: true, off: BIG, from: -0.4, to: pudT - 0.1 });
tag({ text: 'No se pudre', big: true, off: BIG, from: pudT - 0.1, to: c[1] + 0.2 });
tag({ text: '¿Qué hay adentro?', big: true, off: BIG, from: c[1] + 0.2, to: c[2] });
tag({ text: 'Dentro de la célula', big: true, off: BIG, from: c[2] + 0.05, to: enzT - 0.1 });
tag({ text: 'Enzima', at: () => T.a.set(CX + 0.55, 1.3, 0.3), off: [60, -230], from: enzT, to: fenT });
tag({ text: 'Fenoles', at: () => T.b.set(CX - 0.62, 1.82, 0.3), off: [0, -250], from: fenT, to: sepT });
tag({ text: 'Separados', big: true, off: BIG, from: sepT, to: c[3] });
tag({ text: '¡Se rompe!', big: true, off: BIG, from: rompeT, to: mezT - 0.2 });
tag({ text: '¡Se juntan!', big: true, off: BIG, from: mezT - 0.2, to: c[4] });
tag({ text: 'Oxígeno', at: () => T.b.set(CX - 0.3, 1.9, 0.5), off: [-110, -170], from: o2T, to: enz5T });
tag({ text: 'Pigmentos marrones', big: true, off: BIG, from: pigT - 0.1, to: c[5] });
tag({ text: 'El limón', big: true, off: BIG, from: limonT - 0.5, to: c[6] });
tag({ text: 'Ácido', big: true, off: BIG, from: acidoT - 0.1, to: CELL_B1 });
tag({ text: 'Vitamina C', big: true, off: BIG, from: vitT - 0.2, to: c[7] });
tag({ text: 'Normal', at: () => T.a.set(LX - 0.78, OY + 0.35, OZ), off: [-40, -190], from: c[7] + 0.2, to: arcticT - 0.2 });
tag({ text: 'Manzana Arctic', big: true, off: BIG, from: oscuT - 0.2, to: c[8] - 0.1 });
tag({ text: 'Gen apagado', big: true, off: BIG, from: vozImp2T + 0.1, to: menosT - 0.3 });
tag({ text: 'Menos del 10%', big: true, off: BIG, from: menosT - 0.3, to: c[9] });
tag({ text: 'Reacción química', big: true, off: BIG, from: c[9] + 0.1, to: nopudT - 0.3 });
tag({ text: 'No se pudre', big: true, off: BIG, from: nopudT - 0.3, to: oxidaT - 0.35 });
tag({ text: 'Solo se oxida', big: true, off: BIG, from: oxidaT - 0.35, to: END + 1 });

// ---------- sonidos ----------
sfx(CHOP, 'thud', 0.8); sfx(CHOP + 0.02, 'tap', 0.6); sfx(CHOP + 0.2, 'pop', 0.5);
sfx(pudT - 0.2, 'riser', 0.3);
sfx(rompeT, 'riser_to', 0.7); sfx(rompeT + 0.05, 'clang', 0.7); sfx(rompeT + 0.05, 'thud', 0.8);
sfx(mezT, 'pop', 0.6);
sfx(vozImpT, 'riser_to', 0.8); sfx(vozImpT, 'boom', 0.5); sfx(transT, 'pop', 0.6); sfx(pigT, 'puff', 0.5);
sfx(jugoT + 0.1, 'splash', 0.5); sfx(CELL_B0 + 0.3, 'splash', 0.4); sfx(vitT, 'pop', 0.5);
sfx(vozImp2T, 'riser_to', 0.8); sfx(vozImp2T, 'boom', 0.55); sfx(vozImp2T + 0.1, 'clang', 0.5); sfx(menosT, 'tap', 0.4);
sfx(39.6, 'pop', 0.5);

k.follow(t => t < c[2] ? V(0, 1.2, 0) : t < c[5] ? V(CX, 1.2, 0) : t < CELL_B0 ? V(0.3, 1.2, 0) : t < CELL_B1 ? V(CX, 1.2, 0) : t < c[7] ? V(0.3, 1.2, 0) : t < c[9] ? V(LX, 1.2, 0) : V(0.1, 1.2, 0));
k.run(t => { chefPose(t); fruitPose(t); poseCell(t); poseLab(t); });
