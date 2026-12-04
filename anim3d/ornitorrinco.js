// Episodio (En 60 Segundos): el ornitorrinco brilla bajo luz ultravioleta y es raro en todo.
// Cuatro decorados lado a lado en x: LABORATORIO (0), MADRIGUERA (40), ORILLA (80) y RÍO por dentro (120).
// El ornitorrinco es un animal de caricatura hecho por código (elipsoides con contorno); el brillo UV mezcla color y emisión.
//
// LISTA DE TOMAS (una cada 1,5-2 s, con su acción)
//  LAB   0.0 general: científica con la linterna UV + ornitorrinco entero brillando (cuadro 0)
//        1.2 primer plano del ornitorrinco brillando (cola, pico, pelaje) · 2.3 contrapicado de la linterna que baja
//  f2    3.4 general, la científica se asombra, signos ? · 4.5 detalle de la cara del ornitorrinco que parpadea
//  MADR  5.6 general de la madriguera (hembra en el nido) · 6.6 detalle: aparecen los huevos
//  ORILLA 7.8 general: dos machos se acercan · 9.0 burbuja con el espolón y la gota de veneno
//        10.1 contrapicado de los dos machos cara a cara · 11.2 primer plano: el pinchazo · 12.0 general: el golpeado huye
//  RÍO  12.7 general: nada en la superficie · 13.9 se zambulle (plano medio) · 15.0 primer plano: cierra ojos/orejas/nariz
//        16.4 general bajo el agua, a ciegas
//  f6   18.3 primer plano del pico, aparecen las ondas · 19.7 general: camarones escondidos mandan ondas
//        21.0 detalle del pico barriendo · 22.3 burbuja: 40.000 sensores · 23.2 el bocado
//  LAB  24.5 científica rascándose la cabeza · 25.8 primer plano del ornitorrinco · 27.2 general: apaga y vuelve a encender (bucle)
//        28.8 detalle del pelaje brillando · 30.2 contrapicado final · 31.0 general igual al cuadro 0
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, lamp, hills } from '/lib/decor.js';

const k = await setup('ornitorrinco', { sky: [[0, '#2b1c5c'], [1, '#5a43a0']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const LX = 0, MX = 40, OX = 80, RX = 120;
const T = { a: V(0, 0, 0), b: V(0, 0, 0), sh: V(0, 0, 0), h1: V(0, 0, 0), h2: V(0, 0, 0), hr: V(0, 0, 0), ph: V(0, 0, 0), tip: V(0, 0, 0), tgt: V(0, 0, 0) };
const easeIO = u => u * u * (3 - 2 * u);
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
/** Elipsoide con contorno: el grosor del borde sale del tamaño medio de la pieza. */
function ell(parent, color, sx, sy, sz, x, y, z, { w = 0.02, mats = null, outline = true } = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), flat(color)); m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  if (outline) outlined(m, w / Math.cbrt(sx * sy * sz)); if (mats) mats.push(m.material); parent.add(m); return m;
}

// ---------- tiempos ----------
const brillaT = at('brilla', 0), azulT = at('azulado', 0);
const raroT = at('raro', c[1]);
const mamiT = at('mamifero', c[2]), huevosT = at('huevos', c[2]);
const machoT = at('macho', c[3]), espolonT = at('espolon', c[3]), venenT = at('venenoso', c[3]), peleaT = at('pelear', c[3]);
const peroT = at('pero', c[4]), masRaroT = at('raro', c[4]), buceaT = at('bucea', c[4]), ojosT = at('ojos', c[4]), orejasT = at('orejas', c[4]), narizT = at('nariz', c[4]);
const asiT = at('asi', c[5]), cazaT = at('caza', c[5]), picoT = at('pico', c[5]), detT = at('detecta', c[5]), electT = at('electricidad', c[5]), musT = at('musculos', c[5]), presasT = at('presas', c[5]);
const brilloT = at('brillo', c[6]), nadieT = at('nadie', c[6]), sirveT = at('sirve', c[6]);
const porT = at('por', c[7]), iluminT = at('iluminan', c[7]), uvT = at('ultravioleta', c[7]), raro2T = at('raro', c[7]), brilleT = at('brille', c[7]);
const OFF_T = c[7] + 0.15, ON_T = iluminT - 0.2;       // en el cierre se apaga la linterna y se vuelve a prender

// =====================================================================================
// ORNITORRINCO
// =====================================================================================
const FUR = new THREE.Color(0x7d5c42), GLOWC = new THREE.Color(0x4fe6c6), GLOWE = new THREE.Color(0x1fd9b0);
function makePlatypus({ spur = false } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const furM = [], billM = [];
  ell(body, 0x7d5c42, 0.58, 0.25, 0.32, 0, 0.26, 0, { w: 0.025, mats: furM });
  const tail = new THREE.Group(); tail.position.set(-0.62, 0.16, 0); body.add(tail);
  ell(tail, 0x6b4c36, 0.32, 0.06, 0.16, -0.2, 0, 0, { w: 0.02, mats: furM });
  // pies palmeados
  const feet = [];
  for (const [x, z] of [[0.3, 0.24], [0.3, -0.24], [-0.3, 0.24], [-0.3, -0.24]]) feet.push(ell(body, 0xe69a4a, 0.12, 0.035, 0.09, x, 0.03, z, { w: 0.015 }));
  const spurs = [];
  if (spur) for (const z of [0.2, -0.2]) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.12, 8), flat(0xfff0c0)); s.position.set(-0.4, 0.09, z); s.rotation.z = PI / 2 + 0.3; outlined(s, 0.012); body.add(s); spurs.push(s); }
  // cabeza (gira desde el cuello)
  const head = new THREE.Group(); head.position.set(0.3, 0.28, 0); body.add(head);
  const hp = (x, y, z) => [x - 0.3, y - 0.28, z];
  ell(head, 0x7d5c42, 0.22, 0.19, 0.2, ...hp(0.52, 0.3, 0), { w: 0.025, mats: furM });
  ell(head, 0x2e333d, 0.31, 0.05, 0.17, ...hp(0.8, 0.24, 0), { w: 0.02, mats: billM });
  ell(head, 0x454b57, 0.27, 0.025, 0.14, ...hp(0.82, 0.275, 0), { outline: false });          // parte de arriba del pico, un tono más claro
  const eyes = [1, -1].map(s => {
    const g = new THREE.Group(); g.position.set(...hp(0.6, 0.37, s * 0.175)); head.add(g);
    ell(g, 0xffffff, 0.055, 0.055, 0.04, 0, 0, 0, { w: 0.012 });
    ell(g, 0x15171c, 0.03, 0.03, 0.03, 0.018, -0.004, s * 0.022, { outline: false });
    const lid = ell(g, 0x7d5c42, 0.064, 0.064, 0.05, 0, 0, s * 0.006, { outline: false, mats: furM }); lid.scale.y = 0.0001;
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.016), INK); line.position.set(0, -0.01, s * 0.06); line.rotation.y = s > 0 ? 0 : PI; line.visible = false; g.add(line);
    return { lid, line };
  });
  const ears = [1, -1].map(s => ell(head, 0x15171c, 0.03, 0.03, 0.012, ...hp(0.43, 0.33, s * 0.186), { outline: false }));
  const nostrils = [1, -1].map(s => ell(head, 0x15171c, 0.02, 0.012, 0.02, ...hp(0.9, 0.282, s * 0.05), { outline: false }));
  const headPt = new THREE.Object3D(); headPt.position.set(...hp(0.6, 0.62, 0)); head.add(headPt);
  const tipPt = new THREE.Object3D(); tipPt.position.set(...hp(1.08, 0.24, 0)); head.add(tipPt);
  const st = { x: 0, y: 0, z: 0, s: 0.5 };
  return {
    root, head, headPt, tipPt, st,
    pose({ x = 0, y = 0, z = 0, yaw = -0.5, pitch = 0, roll = 0, s = 0.5, t = 0, eyes: ec = 0, ear = 1, nose = 1, glow = 0, sq = 1, walk = 0, phase = 0, turn = 0, tilt = 0, tailUp = 0, visible = true }) {
      root.visible = visible; if (!visible) return;
      Object.assign(st, { x, y, z, s });
      root.position.set(x, y, z); root.rotation.set(0, yaw, pitch); root.scale.setScalar(s);
      body.rotation.x = roll; body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); body.position.y = 0;
      head.rotation.set(0, turn, tilt); tail.rotation.z = -0.05 + 0.1 * Math.sin(t * 2.2) + tailUp;
      feet.forEach((f, i) => { const u = Math.sin(phase * PI * 2 + (i % 2 ? PI : 0) + (i > 1 ? PI / 2 : 0)); f.position.y = 0.03 + walk * 0.04 * Math.max(0, u); f.position.x = [0.3, 0.3, -0.3, -0.3][i] + walk * 0.05 * u; });
      eyes.forEach(e => { e.lid.scale.y = 0.064 * Math.max(ec, 0.001); e.lid.position.y = (1 - ec) * 0.05; e.line.visible = ec > 0.7; });
      ears.forEach(m => m.scale.set(0.03 * ear + 0.0001, 0.03 * ear + 0.0001, 0.012)); nostrils.forEach(m => m.scale.set(0.02 * nose + 0.0001, 0.012 * nose + 0.0001, 0.02 * nose + 0.0001));
      furM.forEach(m => { m.color.copy(FUR).lerp(GLOWC, glow * 0.85); m.emissive.copy(GLOWE).multiplyScalar(glow * 0.75); });
      billM.forEach(m => { m.color.set(0x2e333d).lerp(GLOWC, glow * 0.25); m.emissive.copy(GLOWE).multiplyScalar(glow * 0.25); });
      body.updateMatrixWorld(true);
    },
  };
}
const faceCam = (p, o = {}) => ({ yaw: -0.55, ...o });

// =====================================================================================
// LABORATORIO (x = 0), todo en violeta (nunca negro)
// =====================================================================================
k.plane(scene, 0x3a2a78, 44, 12, LX, 6, -2.3);
surface(scene, tex.stripes({ a: '#3d2c82', b: '#35266f', dot: '#4a3790' }, 20, 5.5), 44, 12, LX, 6, -2.2);
surface(scene, tex.tiles({ base: '#4a3790', line: '#3a2a78', n: 3 }, 14, 10), 44, 30, LX, 0.001, 0, true);
k.plane(scene, 0x6a56b8, 44, 1.0, LX, 0.5, -2.19); k.plane(scene, INK, 44, 0.06, LX, 1.02, -2.18);
// estante con frascos y cartel UV
block(scene, 0x8a6a4a, LX - 1.5, LX + 0.2, 3.0, 3.1, -1.7, -2.15, 0.014);
[[-1.25, 0xe0a030], [-0.9, 0x3f8f6b], [-0.55, 0xc8443a], [-0.2, 0x3b82c4], [0.05, 0xf2c230]].forEach(([x, col]) => { block(scene, col, LX + x - 0.11, LX + x + 0.11, 3.1, 3.42, -1.85, -2.1, 0.012); block(scene, 0xe9e4d6, LX + x - 0.08, LX + x + 0.08, 3.42, 3.5, -1.9, -2.05, 0.01); });
windowPic(scene, 1.0, 1.3, LX - 1.9, 2.0, -2.17, { sky: '#7c68c4', curtain: '#9a5cff' });
picture(scene, 0.9, 0.7, LX + 1.3, 2.0, -2.15, (g, W, H) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, W, H); const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#ff5a5a'); gr.addColorStop(0.4, '#ffe14a'); gr.addColorStop(0.7, '#59c36a'); gr.addColorStop(1, '#9a5cff'); g.fillStyle = gr; g.fillRect(W * 0.1, H * 0.3, W * 0.8, H * 0.4); g.lineWidth = 16; g.strokeStyle = '#1e1428'; g.strokeRect(0, 0, W, H); });
// mesa
const TABLE_Y = 0.78, PX = 0.42;
block(scene, 0xe2dcf2, LX - 0.35, LX + 1.6, 0, 0.74, 0.5, -0.4, 0.018); block(scene, 0x8a6a9a, LX - 0.42, LX + 1.67, 0.74, 0.8, 0.56, -0.46, 0.016);
{ const mic = new THREE.Group(); mic.position.set(LX + 1.45, TABLE_Y, -0.1); scene.add(mic);       // microscopio
  block(mic, 0x2a2d36, -0.1, 0.1, 0, 0.04, 0.1, -0.1, 0.01); block(mic, 0x3b82c4, -0.03, 0.03, 0.04, 0.4, 0.02, -0.02, 0.01); block(mic, 0xc9ced6, -0.04, 0.12, 0.3, 0.38, 0.04, -0.04, 0.008); }
for (const x of [-1.9, 2.2]) { const p = new THREE.Group(); p.position.set(LX + x, 0, -0.9); scene.add(p); block(p, 0xb5654a, -0.18, 0.18, 0, 0.36, 0.18, -0.18, 0.016); for (const [dx, dy, r] of [[0, 0.7, 0.28], [-0.2, 0.52, 0.2], [0.2, 0.54, 0.2]]) { const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(0x4f9a5a)), 0.02); lf.position.set(dx, dy, 0); p.add(lf); } }
const sci = makeToon({ shirt: 0xf4f1e8, hair: 0x5a2f22, detail: ['collar', 'buttons'], trim: 0x9a5cff }); scene.add(sci.root);
const lampG = new THREE.Group(); scene.add(lampG);
{ const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 10), flat(0x2a2d36)), 0.01); h.rotation.x = PI / 2; h.position.z = 0.02; lampG.add(h);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.05, 0.14, 14), flat(0x9a5cff, { emissive: 0x6a3cc0 })), 0.012); hd.rotation.x = PI / 2; hd.position.z = 0.2; lampG.add(hd); }
const beamGeo = new THREE.ConeGeometry(1, 1, 28, 1, true); beamGeo.translate(0, -0.5, 0); beamGeo.rotateX(-PI / 2);
const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xc79bff, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); lampG.add(beam);
const halo = disc(scene, 0.75, new THREE.MeshBasicMaterial({ color: 0x5fffd0, transparent: true, opacity: 0, depthWrite: false }), LX + PX, TABLE_Y + 0.3, -0.15);
const mote = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: 0xe6d6ff, transparent: true })); scene.add(m); return m; });
const pLab = makePlatypus();
const sparksLab = [0, 1, 2, 3].map(() => k.glyph('✦', '#aaffe8', 0.3));
const qLab = k.glyph('?', '#ffd23a', 0.5), qLab2 = k.glyph('?', '#ffd23a', 0.4), bangLab = k.glyph('!', '#ffd23a', 0.5);

// =====================================================================================
// MADRIGUERA (x = 40): corte de la tierra con el nido
// =====================================================================================
picture(scene, 16, 11, MX, 3.2, -1.9, (g, W, H) => {
  g.fillStyle = '#8a5a3a'; g.fillRect(0, 0, W, H); const r = n => Math.abs((Math.sin(n * 91.7) * 43758.5) % 1);
  for (let i = 0; i < 90; i++) { g.fillStyle = i % 3 ? '#9a6844' : '#74482c'; g.beginPath(); g.arc(r(i) * W, r(i + 99) * H, 6 + r(i + 7) * 16, 0, 7); g.fill(); }
}, 1024);
disc(scene, 3.15, INK, MX, 1.6, -1.75, 2.25); disc(scene, 3.05, 0x5a3a28, MX, 1.6, -1.74, 2.15);
k.plane(scene, 0x6e4a32, 30, 9, MX, 0.0, -1.1, true);
for (const [x, len] of [[-1.6, 0.9], [-0.7, 1.4], [0.9, 1.1], [1.7, 0.7], [-2.2, 0.6]]) { const rt = new THREE.Mesh(new THREE.PlaneGeometry(0.04, len), basic(0x3a2418)); rt.position.set(MX + x, 3.45 - len / 2, -1.7); scene.add(rt); }
{ const out = disc(scene, 0.6, INK, MX + 2.45, 1.0, -1.6, 0.85); disc(scene, 0.54, 0xbfe6a8, MX + 2.45, 1.0, -1.59, 0.79); }   // la salida, con luz de afuera
const nest = ell(scene, 0xd9b24a, 1.05, 0.2, 0.75, MX - 0.1, 0.1, 0.0, { w: 0.03 });
for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, st = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.025), basic(i % 2 ? 0xb8923a : 0xf0d27a)); st.position.set(MX - 0.1 + Math.cos(a) * 0.82, 0.18 + 0.05 * Math.sin(i * 2), 0.38 + Math.sin(a) * 0.4); st.rotation.z = 0.5 * Math.sin(i * 3); scene.add(st); }
for (const [x, z, r] of [[-1.9, -0.6, 0.18], [1.6, -0.4, 0.14], [-1.5, 0.5, 0.1]]) ell(scene, 0x8a8f99, r, r * 0.7, r, MX + x, r * 0.5, z, { w: 0.02 });
for (const [x, z, h] of [[1.7, 0.5, 0.3], [2.0, 0.2, 0.2], [-1.9, 0.6, 0.25]]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, h, 8), flat(0xf3ecd3)); st.position.set(MX + x, h / 2, z); outlined(st, 0.01); scene.add(st); ell(scene, 0xd9503a, 0.13, 0.08, 0.13, MX + x, h, z, { w: 0.015 }); }
const dirt = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), basic(0x5a3a28)); scene.add(m); return m; });
const pEgg = makePlatypus();
const eggs = [0, 1].map(i => ell(scene, 0xf3ecd3, 0.1, 0.13, 0.1, MX + 0.62 + 0.27 * i, 0.15, 0.5 - 0.06 * i, { w: 0.02 }));
const sparksEgg = [0, 1, 2].map(() => k.glyph('✦', '#fff1a8', 0.3));
const bangEgg = k.glyph('!', '#ffd23a', 0.5);

// =====================================================================================
// ORILLA (x = 80): dos machos y el espolón
// =====================================================================================
picture(scene, 40, 16, OX, 7.6, -9, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5fb0ea'); gr.addColorStop(0.6, '#bfe6f7'); gr.addColorStop(1, '#fdf3d6'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, 64);
hills(scene, OX, -8, [[-4, 4.5, 0xa9d3a2], [3, 5.2, 0x97c88f]]);
k.cloud(OX - 2.6, 6.0, -8, 1.1); k.cloud(OX + 3.0, 7.0, -8, 0.9);
surface(scene, tex.grass({}, 14, 10), 44, 30, OX, 0.001, 0, true);
k.plane(scene, 0x4aa8e8, 44, 1.5, OX, 0.006, -2.1, true); k.plane(scene, 0xeaf6ff, 44, 0.06, OX, 0.008, -1.3, true);
k.tree(OX - 2.5, -3.2); k.tree(OX + 3.1, -3.6, { h: 2.6, leaf: 0x6dbb58 });
for (const x of [-2.2, -1.6, 1.9, 2.5, 2.9]) for (let j = 0; j < 3; j++) { const rd = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 1.0 + 0.2 * j), basic(0x4f9a3a)); rd.position.set(OX + x + 0.1 * j, 0.5 + 0.1 * j, -1.0 - 0.1 * j); rd.rotation.z = 0.12 * (j - 1); scene.add(rd); }
k.birds([[OX, 5.6, 0], [OX, 6.3, 6]]);
const pM1 = makePlatypus({ spur: true }), pM2 = makePlatypus({ spur: true });
// burbuja con un zoom del espolón (el pie de atrás con la gota de veneno)
const bub = new THREE.Group(); bub.position.set(OX, 1.7, 0.6); scene.add(bub);
disc(bub, 0.66, INK, 0, 0, 0); disc(bub, 0.62, 0xcfeaf7, 0, 0, 0.005);
{ const leg = ell(bub, 0x7d5c42, 0.16, 0.34, 0.1, -0.2, 0.25, 0.04, { w: 0.02 }); leg.rotation.z = -0.4;
  ell(bub, 0xe69a4a, 0.3, 0.09, 0.1, -0.12, -0.17, 0.05, { w: 0.02 });
  for (const [x, y] of [[0.06, -0.2], [0.1, -0.15], [0.12, -0.09]]) ell(bub, 0xe69a4a, 0.07, 0.05, 0.06, x, y, 0.06, { w: 0.012 });
  const sp = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.46, 10), flat(0xfff0c0)); sp.position.set(0.2, 0.0, 0.07); sp.rotation.z = -0.6; outlined(sp, 0.014); bub.add(sp); }
const drop = ell(bub, 0x59c36a, 0.05, 0.07, 0.05, 0.34, -0.2, 0.1, { w: 0.01 });
const sparksOr = [0, 1, 2].map(() => k.glyph('✦', '#fff1a8', 0.22));
const bangOr = k.glyph('!', '#ffd23a', 0.6);

// =====================================================================================
// RÍO por dentro (x = 120)
// =====================================================================================
picture(scene, 40, 16, RX, 8.6, -4, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5fb0ea'); gr.addColorStop(1, '#d4effa'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, 64);
k.cloud(RX - 2.4, 4.6, -3.5, 1); k.cloud(RX + 2.8, 5.6, -3.5, 0.8);
k.plane(scene, 0x4aa8e8, 44, 2.1, RX, 1.05, -1.0); k.plane(scene, 0x3b8ed0, 44, 1.0, RX, 0.5, -0.99);
k.plane(scene, 0xc9a56a, 44, 9.0, RX, -4.05, -0.98); k.plane(scene, INK, 44, 0.04, RX, 0.45, -0.97);
const surfLine = k.plane(scene, 0xeaf6ff, 44, 0.06, RX, 2.1, -0.96);
const waves = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.035), basic(0xffffff)); m.position.set(RX - 3 + i * 0.75, 2.1, -0.9); scene.add(m); return m; });
const frontWater = new THREE.Mesh(new THREE.PlaneGeometry(44, 2.1), new THREE.MeshBasicMaterial({ color: 0x4aa8e8, transparent: true, opacity: 0.16, depthWrite: false })); frontWater.position.set(RX, 1.05, 1.0); scene.add(frontWater);
for (const [x, z, r] of [[-1.3, -0.4, 0.12], [-0.5, -0.5, 0.08], [0.9, -0.3, 0.14], [1.8, -0.6, 0.1], [2.3, -0.2, 0.09], [-2.1, -0.5, 0.11]]) ell(scene, 0x9aa3ae, r, r * 0.7, r, RX + x, 0.4 + r * 0.4, z, { w: 0.015 });
const weeds = Array.from({ length: 9 }, (_, i) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.7 + 0.15 * (i % 3)), basic(i % 2 ? 0x3f8f5a : 0x59c36a)); w.geometry.translate(0, 0.35, 0); w.position.set(RX - 2.6 + i * 0.65, 0.42, -0.7 + 0.1 * (i % 3)); scene.add(w); return w; });
for (const x of [-2.2, -1.6, 2.0, 2.6]) for (let j = 0; j < 2; j++) { const rd = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 1.4), basic(0x4f9a3a)); rd.position.set(RX + x + 0.12 * j, 2.8, -0.9); rd.rotation.z = 0.1 * (j ? 1 : -1); scene.add(rd); }
k.birds([[RX, 4.6, 2]]);
const pRiv = makePlatypus();
function makeShrimp() {
  const g = new THREE.Group(); scene.add(g);
  ell(g, 0xf08a6a, 0.12, 0.07, 0.07, 0, 0.07, 0, { w: 0.012 }); ell(g, 0xf08a6a, 0.06, 0.05, 0.02, -0.14, 0.05, 0, { w: 0.01 });
  for (const e of [0.025, -0.025]) ell(g, 0x15171c, 0.014, 0.014, 0.014, 0.1, 0.1, e + 0.06 * Math.sign(e), { outline: false });
  const an = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.012), INK); an.position.set(0.2, 0.13, 0); an.rotation.z = 0.3; g.add(an);
  return g;
}
const shrimps = [[RX + 1.45, 0.5, 0.2], [RX + 1.85, 0.5, 0.3], [RX + 1.2, 0.5, 0.1]].map(([x, y, z]) => { const g = makeShrimp(); g.userData = { x, y, z }; g.position.set(x, y, z); return g; });
const rocks = [[RX + 1.2, 0.5, 0.45, 0.17], [RX + 2.3, 0.5, 0.5, 0.15]].map(([x, y, z, r]) => ell(scene, 0x9aa3ae, r, r * 0.8, r * 0.8, x, y, z, { w: 0.02 }));
const eRings = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 36), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const bubblesR = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.8 })); m.visible = false; scene.add(m); return m; });
const splashR = Array.from({ length: 7 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(0x7cc4f0)), 0.008); m.visible = false; scene.add(m); return m; });
// burbuja del pico con los sensores
const bubB = new THREE.Group(); bubB.position.set(RX + 0.55, 2.75, 0.8); scene.add(bubB);
disc(bubB, 0.66, INK, 0, 0, 0); disc(bubB, 0.62, 0xcfeaf7, 0, 0, 0.005);
ell(bubB, 0x2e333d, 0.4, 0.09, 0.2, 0, -0.05, 0.03, { w: 0.02 });
for (let i = 0; i < 12; i++) disc(bubB, 0.018, 0xffe14a, -0.3 + (i % 6) * 0.12, 0.02 + (i > 5 ? -0.1 : 0.02) - 0.07, 0.12);
const sparksR = [0, 1, 2].map(() => k.glyph('✦', '#fff1a8', 0.3));
const okR = k.glyph('✓', '#59c36a', 0.6), bangR = k.glyph('!', '#ffd23a', 0.5), qR = k.glyph('?', '#ffd23a', 0.5);

// =====================================================================================
// POSES
// =====================================================================================
const labGlow = t => { if (t < c[2]) return (0.4 + 0.6 * prog(t, 0, 0.9)); if (t < OFF_T) return 1; return 1 - 1 * prog(t, OFF_T, OFF_T + 0.45) + prog(t, ON_T, ON_T + 0.5); };
const lampOn = t => (t < OFF_T ? 1 : clamp01(1 - prog(t, OFF_T, OFF_T + 0.35) + prog(t, ON_T, ON_T + 0.4)));
const labVisible = t => t < c[2] || t >= c[6];

function poseLab(t) {
  const on = labVisible(t);
  sci.root.visible = on; lampG.visible = on; pLab.root.visible = on; halo.visible = on;
  const gl = on ? labGlow(t) : 0, lo = on ? lampOn(t) : 0;
  const late = t >= c[6];
  // científica: sostiene la linterna; en el final se rasca la cabeza
  const scratch = late ? win(t, c[6] + 0.1, sirveT + 0.3, 0.3) : 0;
  const sx = -0.62;
  sci.head.getWorldPosition(T.sh);
  const handR = V(sx + 0.42 + 0.02 * Math.sin(t * 2.3), 1.26 + 0.03 * Math.sin(t * 1.9), 0.28);
  const p = { x: sx, face: 0.55, squash: breathe(t), look: t < 3.0 ? V(0.55, 1.0, 3) : late && scratch > 0.5 ? V(0.3, 1.5, 3.4) : V(0.0, 1.5, 3.4), handR, wR: 1,
    handL: scratch > 0.01 ? V(T.sh.x + 0.14, T.sh.y + 0.12, T.sh.z + 0.12) : V(sx - 0.32, 1.0 + 0.1 * Math.sin(t * 3), 0.3), wL: Math.max(scratch, 0.85),
    y: hop(t, c[1] + 0.05, 0.12) + hop(t, ON_T + 0.2, 0.1),
    ...moodAt(t, [[0, 'happy'], [c[1], 'surprised'], [c[1] + 1.6, 'happy'], [c[6], 'worried'], [sirveT, 'neutral'], [c[7], 'surprised'], [ON_T + 0.3, 'happy']]) };
  if (on) sci.pose(alive({ blink: blinkAt(t, 0.4), ...p }, t, 0.8));
  sci.hand(1, T.h1);
  lampG.position.copy(T.h1); T.tgt.set(LX + PX - 0.1, TABLE_Y + 0.25, 0.0); lampG.lookAt(T.tgt);
  const L = T.h1.distanceTo(T.tgt); beam.scale.set(0.45, 0.45, L); beam.material.opacity = 0.16 * lo; beam.visible = lo > 0.01;
  // ornitorrinco sobre la mesa
  const curious = win(t, 1.0, 2.2, 0.4);
  pLab.pose({ visible: on, x: LX + PX, y: TABLE_Y, z: 0.15, yaw: -0.9 + 0.1 * Math.sin(t * 0.8), s: 0.74, t, eyes: blinkAt(t, 1.2) * 0.95, glow: gl, sq: breathe(t, 1) * settle(t, 0.0, 0.0), turn: 0.18 * Math.sin(t * 1.3) + 0.2 * curious, tilt: 0.06 * Math.sin(t * 2.1) });
  pLab.headPt.getWorldPosition(T.ph);
  halo.material.opacity = 0; halo.position.y = TABLE_Y + 0.28;
  mote.forEach((m, i) => { const u = (t * 0.25 + i / 12) % 1; const q = lerp(0, 1, u); m.visible = on && lo > 0.05; m.position.set(lerp(T.h1.x + 0.1, LX + PX, q) + 0.1 * Math.sin(t * 2 + i * 2), lerp(T.h1.y, TABLE_Y + 0.25, q) + 0.2 * Math.sin(i * 3.1 + t) , 0.15 + 0.2 * Math.sin(i)); m.material.opacity = 0.7 * Math.sin(PI * u) * lo; });
  sparksLab.forEach((m, i) => { const kk = on ? win(t, 0.2 + 0.3 * i, 3.2, 0.3) * (0.55 + 0.45 * Math.sin(t * 8 + i * 1.6)) * gl : 0; k.glyphAt(m, T.a.set(LX + PX, TABLE_Y + 0.3, 0.2), [-0.55, 0.62, -0.3, 0.42][i], [0.42, 0.32, 0.72, 0.8][i], Math.max(kk, 0), t * 1.2 + i); });
  const lateS = late && t < c[7];
  k.glyphAt(qLab, T.sh, 0.05, 0.62, late ? popIn(t, c[6] + 0.4, c[7] - 0.1) : 0, 0.12 * Math.sin(t * 6));
  k.glyphAt(qLab2, T.sh, 0.42, 0.78, lateS ? popIn(t, nadieT - 0.1, c[7] - 0.1) : 0, -0.15 * Math.sin(t * 6 + 1));
  k.glyphAt(bangLab, T.sh, 0.05, 0.62, popIn(t, c[1] + 0.15, c[1] + 1.8), 0.1 * Math.sin(t * 7));
}

function poseEgg(t) {
  const on = t >= c[2] && t < c[3];
  pEgg.pose({ visible: on, x: MX - 0.1, y: 0.2, z: 0.12, yaw: -0.65, s: 0.68, t, eyes: blinkAt(t, 0.3) * 0.95, sq: breathe(t, 2) * (1 + 0.03 * Math.sin(t * 3)), turn: 0.2 * Math.sin(t * 1.5), tilt: 0.05 * Math.sin(t * 2.4), tailUp: 0.05 });
  eggs.forEach((e, i) => { const s = popIn(t, huevosT - 0.15 + 0.22 * i, END + 5); e.visible = on && s > 0.005; e.scale.set(0.1 * s, 0.13 * s * settle(t, huevosT + 0.3 + 0.2 * i, 0.18), 0.1 * s); e.position.y = 0.15 + hop(t, huevosT + 0.1 + 0.22 * i, 0.12, 0.35) * 1; });
  dirt.forEach((m, i) => { const u = (t * 0.5 + i / 10) % 1; m.visible = on; m.position.set(MX - 2 + (i * 0.47) % 4 + 0.05 * Math.sin(t * 3 + i), 3.0 - 3.0 * u, 0.2 + 0.1 * (i % 3)); });
  pEgg.headPt.getWorldPosition(T.hr);
  sparksEgg.forEach((m, i) => { const kk = on ? popIn(t, huevosT + 0.1 + 0.1 * i, huevosT + 1.1 + 0.1 * i) * (0.6 + 0.4 * Math.sin(t * 9 + i)) : 0; k.glyphAt(m, T.a.set(MX + 0.75, 0.3, 0.46), [-0.4, 0.4, 0.05][i], [0.45, 0.4, 0.75][i], kk, t * 2 + i); });
}

function poseOrilla(t) {
  const on = t >= c[3] && t < c[4];
  const lo = c[3], jab = peleaT + 0.1;
  const walk1 = lin(t, lo, lo + 1.2);                                   // se acercan
  const lunge = win(t, jab - 0.05, jab + 0.4, 0.15), hitT = jab + 0.12;
  const x1 = lerp(OX - 0.95, OX - 0.7, easeIO(walk1)) + 0.22 * lunge;
  const recoil = prog(t, hitT, hitT + 0.35), flee = lin(t, hitT + 0.45, hitT + 1.9);
  const x2 = lerp(OX + 0.95, OX + 0.7, easeIO(walk1)) + 0.2 * recoil + 3.2 * easeIO(flee);
  const ph1 = (walk1 < 1 ? walk1 * 2.2 : 0), ph2 = (walk1 < 1 ? walk1 * 2.2 : 0) + flee * 6;
  pM1.pose({ visible: on, x: x1, y: 0.02 + hop(t, jab - 0.1, 0.1, 0.4), z: 0.2, yaw: -0.4, s: 0.55, t, eyes: blinkAt(t, 0.2) * 0.9, walk: walk1 < 1 ? 1 : 0, phase: ph1, pitch: 0.28 * lunge, sq: breathe(t) * settle(t, jab, 0.08), turn: 0.1 * Math.sin(t * 2) });
  pM2.pose({ visible: on, x: x2, y: 0.02 + 0.14 * recoil * (1 - flee), z: 0.2, yaw: PI + 0.4 + 0.1 * flee, s: 0.55, t, eyes: blinkAt(t, 0.9) * 0.9 + 0.6 * recoil * (1 - flee), walk: (walk1 < 1 || flee > 0.01) ? 1 : 0, phase: ph2, pitch: -0.35 * recoil * (1 - flee), roll: 0.2 * recoil, sq: breathe(t, 2) * (1 - 0.18 * recoil * (1 - flee)), turn: -0.1 * Math.sin(t * 2) });
  pM1.headPt.getWorldPosition(T.h1); pM2.headPt.getWorldPosition(T.h2);
  // burbuja del espolón
  const b = popIn(t, espolonT - 0.2, peleaT - 0.4); bub.visible = on && b > 0.01; bub.scale.setScalar(Math.max(1.0 * b, 0.001)); bub.rotation.z = 0.04 * Math.sin(t * 2.4);
  const dr = lin(t, venenT - 0.1, venenT + 1.2) % 1; drop.position.set(0.34 + 0.02 * Math.sin(t * 3), -0.2 - 0.24 * dr * dr * (t > venenT - 0.1 ? 1 : 0), 0.1); drop.scale.set(0.05 * (1 - 0.5 * dr * dr), 0.07 * (1 - 0.5 * dr * dr), 0.05);
  sparksOr.forEach((m, i) => { const kk = on ? popIn(t, hitT + 0.04 * i, hitT + 0.7 + 0.04 * i) : 0; k.glyphAt(m, T.a.set(OX + 0.1, 0.55, 0.5), [-0.3, 0.3, 0.0][i], [0.2, 0.3, 0.6][i], kk, t * 3 + i); });
  k.glyphAt(bangOr, T.h2, 0.0, 0.6, on ? popIn(t, hitT + 0.1, hitT + 1.3) : 0, 0.12 * Math.sin(t * 9));
}

// el ornitorrinco del río: nada en la superficie, se zambulle, cierra todo y caza
const diveT0 = buceaT - 0.6, diveT1 = buceaT + 0.9;
const huntT = detT + 0.4, snapT = presasT + 0.35;
function poseRiver(t) {
  const on = t >= c[4] && t < c[6];
  const dive = prog(t, diveT0, diveT1);
  const sweep = win(t, c[5] - 0.2, snapT, 0.4);
  let x = lerp(RX - 0.8, RX - 0.2, prog(t, c[4], diveT1 + 0.5)) + lerp(0, 0.45, prog(t, c[5] - 1.0, snapT - 0.2)) + 0.12 * prog(t, snapT - 0.2, snapT + 0.3);
  const y = lerp(2.12, 1.0, dive) + 0.06 * Math.sin(t * 1.5) * (1 - dive);
  const pitch = -0.55 * Math.sin(PI * clamp01((t - diveT0) / (diveT1 - diveT0))) * 1.0 - 0.18 * prog(t, c[5] + 1.5, snapT - 0.1) * (1 - prog(t, snapT, snapT + 0.4));
  const eyesC = prog(t, ojosT - 0.1, ojosT + 0.25), earC = 1 - prog(t, orejasT - 0.1, orejasT + 0.2), noseC = 1 - prog(t, narizT - 0.1, narizT + 0.2);
  pRiv.pose({ visible: on, x, y, z: 0.1, yaw: -0.45, s: 0.62, t, eyes: eyesC, ear: earC, nose: noseC, pitch, turn: 0.4 * Math.sin(t * 5) * sweep + 0.15 * Math.sin(t * 1.4), tilt: 0.12 * Math.sin(t * 2.7) * sweep, walk: 0.9, phase: t * 1.4, tailUp: 0.1 * Math.sin(t * 5) });
  pRiv.headPt.getWorldPosition(T.hr); pRiv.tipPt.getWorldPosition(T.tip);
  // ondas del agua en la superficie y chapoteo al zambullirse
  waves.forEach((m, i) => { m.position.x = RX - 3 + ((i * 0.75 + t * 0.35) % 6.75); m.position.y = 2.1 + 0.025 * Math.sin(t * 2 + i); m.scale.x = 1 + 0.4 * Math.sin(t + i); });
  weeds.forEach((m, i) => { m.rotation.z = 0.18 * Math.sin(t * 1.6 + i * 1.3); });
  splashR.forEach((m, i) => { const u = (t - (buceaT - 0.45 + 0.03 * i)) / 0.7; m.visible = on && u > 0 && u < 1; if (!m.visible) return; m.position.set(RX - 0.8 + 0.12 * (i - 3) * (0.5 + u), 2.1 + 0.6 * Math.sin(PI * u) * (0.6 + 0.1 * i), 0.3); m.scale.setScalar(1 - 0.5 * u); });
  bubblesR.forEach((m, i) => { const u = ((t * 0.5 + i / 10) % 1); m.visible = on && t > diveT0 + 0.5; if (!m.visible) return; m.position.set(pRiv.st.x - 0.1 + 0.3 * Math.sin(i * 2.1) + 0.05 * Math.sin(t * 4 + i), 1.0 + 1.1 * u, 0.3); m.scale.setScalar(0.6 + 0.6 * Math.sin(i)); m.material.opacity = 0.8 * (1 - u * u); });
  // camarones: se mueven apenas y mandan ondas eléctricas hacia el pico
  const eat = prog(t, snapT, snapT + 0.35);
  shrimps.forEach((g, i) => { const d = g.userData; g.visible = on && (i > 0 || eat < 0.98); g.position.set(d.x + 0.06 * Math.sin(t * 2 + i), d.y + (i === 0 ? 0.0 : 0), d.z); g.rotation.y = -0.4 + 0.1 * Math.sin(t * 3 + i); g.rotation.z = 0.1 * Math.sin(t * 4 + i); if (i === 0) { g.position.lerp(T.tip, easeIO(eat)); g.scale.setScalar(1 - 0.9 * eat); } else g.scale.setScalar(1); });
  eRings.forEach((m, i) => { const src = shrimps[i % 3], per = 1.0, u = ((((t - huntT + 0.3 - i * 0.33) % per) + per) % per) / per; m.visible = on && t > huntT - 0.5 && t < snapT + 0.1 && u < 1; if (!m.visible) return; m.position.set(src.userData.x, src.userData.y + 0.12, 0.45); m.scale.set(0.06 + 0.5 * u, 0.06 + 0.5 * u, 1); m.material.opacity = 0.8 * (1 - u); });
  const bb = 0; bubB.visible = false; bubB.scale.setScalar(Math.max(1.3 * bb, 0.001)); bubB.rotation.z = 0.03 * Math.sin(t * 3);
  bubB.children.forEach((m, i) => { if (i >= 4) m.material = m.material; });
  sparksR.forEach((m, i) => { const kk = on ? popIn(t, snapT + 0.04 * i, snapT + 0.8 + 0.04 * i) : 0; k.glyphAt(m, T.tip, [0.2, -0.1, 0.1][i], [0.3, 0.45, 0.65][i], kk, t * 3 + i); });
  k.glyphAt(okR, T.hr, 0.0, 0.7, on ? popIn(t, snapT + 0.35, c[6] - 0.15) : 0);
  k.glyphAt(qR, T.hr, 0.1, 0.7, on ? popIn(t, ojosT + 0.3, orejasT + 0.1) * 0 : 0);
}

// =====================================================================================
// CÁMARA
// =====================================================================================
k.shots([
  { t: 0, pos: [0.0, 1.2, 5.8], look: [0.0, 1.15, 0] },                          // general: científica + ornitorrinco enteros
  { t: 0.8, pos: [-0.45, 1.4, 3.6], look: [-0.45, 1.35, 0] },                    // la científica, de cerca
  { t: 1.6, pos: [0.7, 1.1, 4.8], look: [0.7, 1.1, 0] },                         // el ornitorrinco brillando
  { t: 2.4, pos: [0.0, 0.4, 5.8], look: [0.0, 1.2, 0] },                         // contrapicado general
  { t: c[1], pos: [-0.45, 1.4, 3.8], look: [-0.45, 1.35, 0] },                   // la científica se asombra
  { t: c[1] + 0.9, pos: [0.85, 1.2, 3.4], look: [0.85, 1.15, 0] },               // detalle: cara y pico
  { t: c[1] + 1.8, pos: [0.0, 1.3, 6.2], look: [0.0, 1.15, 0] },                 // general
  { t: c[2], pos: [MX + 0.2, 0.9, 5.6], look: [MX + 0.2, 0.7, 0], cut: true },   // madriguera general
  { t: c[2] + 0.9, pos: [MX + 0.0, 0.7, 3.6], look: [MX + 0.0, 0.55, 0] },       // cabeza de la hembra
  { t: huevosT - 0.2, pos: [MX + 0.5, 0.7, 4.3], look: [MX + 0.5, 0.45, 0] },    // los huevos
  { t: c[3], pos: [OX, 1.0, 8.4], look: [OX, 0.7, 0], cut: true },               // orilla general
  { t: c[3] + 0.9, pos: [OX - 0.5, 0.7, 4.6], look: [OX - 0.5, 0.6, 0] },        // macho de cerca
  { t: espolonT - 0.2, pos: [OX, 1.1, 7.0], look: [OX, 1.0, 0] },                // burbuja del espolón
  { t: venenT + 0.4, pos: [OX, 0.3, 6.6], look: [OX, 0.7, 0] },                  // contrapicado machos
  { t: peleaT - 0.5, pos: [OX, 0.65, 6.6], look: [OX, 0.5, 0] },                 // frente a frente
  { t: peleaT + 0.05, pos: [OX, 0.7, 4.4], look: [OX, 0.55, 0] },                // el pinchazo
  { t: peleaT + 0.7, pos: [OX + 0.4, 0.9, 8.0], look: [OX + 0.4, 0.6, 0] },      // general: huye
  { t: c[4], pos: [RX - 0.3, 1.9, 6.4], look: [RX - 0.3, 1.8, 0], cut: true },   // río general
  { t: buceaT - 0.5, pos: [RX - 0.5, 1.5, 4.6], look: [RX - 0.5, 1.5, 0] },     // se zambulle
  { t: buceaT + 0.9, pos: [RX + 0.1, 1.15, 4.3], look: [RX + 0.1, 1.05, 0] },    // medio plano
  { t: ojosT - 0.4, pos: [RX + 0.3, 1.2, 3.0], look: [RX + 0.3, 1.1, 0] },       // cara: ojos, orejas, nariz
  { t: narizT + 0.6, pos: [RX + 0.1, 1.0, 6.2], look: [RX + 0.1, 1.0, 0] },      // general a ciegas
  { t: c[5], pos: [RX + 0.4, 1.0, 4.0], look: [RX + 0.4, 0.95, 0] },             // primer plano del pico
  { t: cazaT + 0.2, pos: [RX + 0.4, 0.95, 6.6], look: [RX + 0.4, 0.9, 0] },      // camarones mandan ondas
  { t: picoT + 0.2, pos: [RX + 0.8, 0.85, 4.2], look: [RX + 0.8, 0.8, 0] },      // pico barriendo
  { t: detT + 0.5, pos: [RX + 0.7, 1.0, 6.4], look: [RX + 0.7, 0.95, 0] },       // general
  { t: electT, pos: [RX + 1.0, 0.8, 3.8], look: [RX + 1.0, 0.75, 0] },           // detalle
  { t: musT + 0.2, pos: [RX + 0.9, 0.75, 5.2], look: [RX + 0.9, 0.7, 0] },        // el bocado
  { t: c[6], pos: [LX - 0.95, 1.5, 3.8], look: [LX - 0.95, 1.5, 0], cut: true }, // científica rascándose
  { t: c[6] + 0.9, pos: [LX + 0.7, 1.15, 4.8], look: [LX + 0.7, 1.15, 0] },      // ornitorrinco
  { t: nadieT + 0.3, pos: [LX + 0.0, 0.5, 5.8], look: [LX + 0.0, 1.2, 0] },      // contrapicado
  { t: c[7], pos: [0.0, 1.2, 5.8], look: [0.0, 1.15, 0] },                        // general: apaga y prende
  { t: c[7] + 1.1, pos: [LX + 0.7, 1.0, 4.0], look: [LX + 0.7, 1.1, 0] },        // detalle apagado
  { t: iluminT + 0.2, pos: [LX - 0.45, 1.4, 3.8], look: [LX - 0.45, 1.35, 0] },  // científica
  { t: iluminT + 1.0, pos: [LX + 0.7, 0.95, 4.2], look: [LX + 0.7, 1.1, 0] },    // pelaje brillando
  { t: uvT + 0.8, pos: [LX, 0.4, 5.8], look: [LX + 0.05, 1.2, 0] },              // contrapicado final
  { t: raro2T + 0.1, pos: [0.0, 1.2, 5.8], look: [0.0, 1.15, 0] },               // general igual al cuadro 0
], { push: 0.1, sway: 0.02 });

// ---------- carteles ----------
tag({ text: 'Brilla bajo luz UV', big: true, off: BIG, from: -0.4, to: c[1] });
tag({ text: 'Ornitorrinco', at: () => T.ph, off: [-110, -230], from: 1.0, to: c[1] });
tag({ text: '¡Lo menos raro!', big: true, off: BIG, from: raroT - 0.3, to: c[2] });
tag({ text: 'Mamífero', at: () => T.hr, off: [-40, -300], from: mamiT, to: huevosT - 0.2 });
tag({ text: '¡Pone huevos!', big: true, off: BIG, from: huevosT - 0.1, to: c[3] });
tag({ text: 'Macho', at: () => T.h1, off: [-60, -320], from: machoT, to: espolonT + 0.3 });
tag({ text: 'Espolón venenoso', big: true, off: BIG, from: espolonT, to: peleaT - 0.5 });
tag({ text: '¡A pelear!', big: true, off: BIG, from: peleaT - 0.3, to: c[4] });
tag({ text: '¡Lo más raro!', big: true, off: BIG, from: peroT, to: buceaT + 0.6 });
tag({ text: 'Ojos', at: () => T.hr, off: [-170, -80], from: ojosT, to: orejasT + 0.3 });
tag({ text: 'Orejas', at: () => T.hr, off: [-170, 60], from: orejasT, to: narizT + 0.4 });
tag({ text: 'Nariz', at: () => T.hr, off: [210, -60], from: narizT, to: c[5] });
tag({ text: 'Caza a ciegas', big: true, off: BIG, from: asiT, to: detT });
tag({ text: '40.000 sensores', at: () => T.tip, off: [-20, 170], from: detT + 0.3, to: snapT - 0.1 });
tag({ text: '¡Electricidad!', big: true, off: BIG, from: electT - 0.1, to: c[6] });
tag({ text: '¿Para qué sirve?', big: true, off: BIG, from: nadieT - 0.1, to: c[7] });
tag({ text: '¡Todo es raro!', big: true, off: BIG, from: raro2T - 0.1, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(c[1], 'pop', 0.6);
sfx(huevosT, 'pop', 0.7); sfx(huevosT + 0.25, 'pop', 0.5);
sfx(espolonT, 'tap', 0.6); sfx(peleaT + 0.12, 'thud', 0.8); sfx(peleaT + 0.12, 'clang', 0.4); sfx(venenT, 'hiss', 0.35);
sfx(buceaT - 0.3, 'splash', 0.7); sfx(ojosT, 'tap', 0.4); sfx(orejasT, 'tap', 0.4); sfx(narizT, 'tap', 0.4);
sfx(asiT + 0.02, 'riser_to', 1); sfx(asiT + 0.02, 'boom', 0.55);
for (let i = 0; i < 4; i++) sfx(detT + 0.5 + i * 0.7, 'tap', 0.35);
sfx(snapT, 'clang', 0.4); sfx(snapT, 'puff', 0.5);
sfx(OFF_T, 'hiss', 0.3); sfx(ON_T, 'pop', 0.6);

k.follow(t => t < c[2] ? V(LX + 0.3, 1.1, 0) : t < c[3] ? V(MX, 0.7, 0) : t < c[4] ? V(OX, 1.0, 0) : t < c[6] ? V(RX, 1.2, 0) : V(LX + 0.3, 1.1, 0));
k.run(t => { poseLab(t); poseEgg(t); poseOrilla(t); poseRiver(t); });
