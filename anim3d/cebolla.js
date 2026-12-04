// Episodio (En 60 Segundos): por qué cortar una cebolla hace llorar.
// Tres decorados lado a lado en x: COCINA (0), DENTRO DE LA CÉLULA (40) y EL OJO (80).
// Los bichitos (compuestos de azufre, enzimas, gas) son blobs con cara, hechos por código.
// Todas las partículas se escalan con tamaños ABSOLUTOS (nada de setScalar sobre geometría de tamaño 1 sin querer).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, lamp } from '/lib/decor.js';

const k = await setup('cebolla');
const { scene, c: cAll, at, END, sfx, tag, BIG } = k;
// La frase 2 (índice 1) es la intriga en la cocina; el resto conserva los índices de antes (c[1] = dentro de la célula).
const f2 = cAll[1], c = [cAll[0], ...cAll.slice(2)];
const CX = 40, EX = 80;                                   // celda y ojo
const T = { e: V(0, 0, 0), a: V(0, 0, 0), b: V(0, 0, 0), c: V(0, 0, 0), d: V(0, 0, 0), head: V(0, 0, 0), onion: V(0, 0, 0), gasC: V(0, 0, 0), cornea: V(EX - 0.1, 0.9, 0.2), hand: V(0, 0, 0) };
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
const rr = (hw, hh, r, n = 5) => { const pts = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, PI * 1.5]]) for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * PI / 2; pts.push([sx * (hw - r) + Math.cos(a) * r, sy * (hh - r) + Math.sin(a) * r]); } return pts; };

// ---------- tiempos ----------
const llorarT = at('llorar', 0), gasT0 = at('gas', 0), momentoT = at('momento', 0), dondeT = at('donde', f2), vozImpT = at('y', c[3]);
const entT = c[1], azufreT = at('azufre', c[1]), enzT = at('enzima', c[1]), sepT = at('separados', c[1]);
const cuchT = at('cuchillo', c[2]), rompeT = at('rompe', c[2]), celT = at('celulas', c[2]), mezT = at('mezcla', c[2]);
const otraT = at('otra', c[3]), reacT = at('reaccion', c[3]), fabT = at('fabrica', c[3]), irriT = at('irritante', c[3]);
const volT = at('volatil', c[4]), subeT = at('sube', c[4]), ojoT = at('ojo', c[4]);
const nerT = at('nervios', c[5]), corT = at('cornea', c[5]), detT = at('detectan', c[5]), avisT = at('avisan', c[5]), cerT = at('cerebro', c[5]);
const glaT = at('glandulas', c[6]), sueltT = at('sueltan', c[6]), diluT = at('diluir', c[6]), lavarT = at('lavar', c[6]);
const porT = c[7], enteraT = at('entera', c[7]), nadieT = at('nadie', c[7]), cortarlaT = at('cortarla', c[7]);
const CUT1 = 0.9;                                       // primer tajo del hook
const LAND_B = cortarlaT + 0.08;                          // tajo final

// ---------- piezas compartidas ----------
const halo = (r) => null;
/** Blob con cara: esfera de radio 1 (se escala con root). mood: neutral happy surprised worried angry */
function makeBlob({ color = 0xffd23a, spots = null, lumps = 0, brow = true } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const sph = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), flat(color)), 0.07); body.add(sph);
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
  const flatM = disc(mouth, 0.2, INK, 0, 0, 0, 0.05);
  const cheeks = [-1, 1].map(s => disc(body, 0.11, new THREE.MeshBasicMaterial({ color: 0xff5a5a, transparent: true, opacity: 0.4 }), s * 0.6, -0.12, 0.8));
  return {
    root, body,
    pose({ x = 0, y = 0, z = 0, r = 0.3, squash = 1, mood = 'neutral', look = null, t = 0, kk = 0, rz = 0 }) {
      root.visible = r > 0.004; if (!root.visible) return;
      root.position.set(x, y, z); root.rotation.z = rz; root.scale.setScalar(r);
      const sq = Math.max(squash, 0.4); body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); body.position.y = -(1 - sq) * 0.9 * 0;
      const bl = blinkAt(t, kk), es = mood === 'surprised' ? 1.2 : 1;
      eyes.forEach(e => {
        e.g.scale.set(es, es * Math.max(1 - 0.9 * bl, 0.1) * (mood === 'angry' ? 0.8 : 1), 1);
        e.bw.visible = mood === 'angry' || mood === 'worried'; e.bw.rotation.z = (mood === 'angry' ? -0.35 : 0.3) * e.s; e.bw.position.y = mood === 'angry' ? 0.27 : 0.34;
        if (look) { T.d.copy(look); root.worldToLocal(T.d); const n = Math.hypot(T.d.x, T.d.y) || 1; e.pupil.position.set(T.d.x / n * 0.07, T.d.y / n * 0.07, 0.02); } else e.pupil.position.set(0, 0, 0.02);
      });
      smile.visible = mood === 'neutral'; frown.visible = mood === 'worried' || mood === 'angry'; oh.visible = mood === 'surprised'; open.visible = mood === 'happy'; flatM.visible = false;
      cheeks.forEach(m => { m.visible = mood === 'happy'; });
    },
  };
}

/** Pedacito de cebolla (hemisferio con la cara de corte hacia la cámara). */
function ringTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#15171c'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#e9b0cf' : '#fbeef4'; g.beginPath(); g.arc(128, 128, 118 - i * 16, 0, 7); g.fill(); }
  g.fillStyle = '#d98ab3'; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const RINGS = ringTex();
function makeOnion(r) {
  const root = new THREE.Group(); scene.add(root);
  const whole = new THREE.Group(); root.add(whole);
  const bulb = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), flat(0xb8508a)), 0.016); bulb.scale.y = 0.88; bulb.castShadow = true; whole.add(bulb);
  for (let i = 0; i < 6; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(r * 1.003, 0.0045, 6, 24, PI), basic(0x7d2f5a)); a.scale.y = 0.88; a.rotation.y = i * PI / 6 * 1; a.rotation.z = PI / 2 - 0.0; a.rotation.order = 'YXZ'; a.rotation.set(0, i * PI / 6, 0); a.rotation.x = 0; whole.add(a); a.rotation.z = 0; a.position.y = 0; a.rotateZ(PI / 2); a.rotateX(0); }
  const neck = outlined(new THREE.Mesh(new THREE.ConeGeometry(r * 0.28, r * 0.6, 14), flat(0xd9b27a)), 0.012); neck.position.y = r * 0.88 + r * 0.22; whole.add(neck);
  const tip = outlined(new THREE.Mesh(new THREE.ConeGeometry(r * 0.1, r * 0.34, 10), flat(0x9a7f50)), 0.01); tip.position.y = r * 0.88 + r * 0.6; whole.add(tip);
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; const h = new THREE.Mesh(new THREE.PlaneGeometry(0.008, r * 0.28), INK); h.position.set(Math.cos(a) * r * 0.22, -r * 0.88 - 0.02, Math.sin(a) * r * 0.22 + r * 0.3); h.rotation.z = Math.cos(a) * 0.5; whole.add(h); }
  const halves = new THREE.Group(); root.add(halves);
  const halfList = [-1, 1].map(s => {
    const h = new THREE.Group(); halves.add(h);
    const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16, 0, PI), flat(0xb8508a, { side: THREE.DoubleSide })), 0.016); dome.scale.y = 0.88; dome.rotation.y = PI; dome.position.z = -0.001; h.add(dome);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ map: RINGS })); cap.scale.y = 0.88; cap.position.z = 0.002; h.add(cap);
    h.position.x = s * r * 1.05; return h;
  });
  return { root, whole, halves, halfList };
}
/** Escala de una nube de gas (blobs). */
const gasBlobs = Array.from({ length: 7 }, () => makeBlob({ color: 0xb98be8, lumps: 5 }));
const gasBig = makeBlob({ color: 0xb98be8, lumps: 7 });

// =====================================================================================
// COCINA (x = 0)
// =====================================================================================
surface(scene, tex.planks({ base: '#c9a27a', line: '#9a7650' }, 10, 7), 34, 24, 0, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#f7f1e2', line: '#dcd2bb', n: 6 }, 14, 4), 34, 10, 0, 5, -2.2);
k.plane(scene, 0x4f8f8f, 34, 1.1, 0, 0.55, -2.19); k.plane(scene, INK, 34, 0.06, 0, 1.12, -2.18);
windowPic(scene, 1.5, 1.4, -1.9, 2.7, -2.17, { curtain: '#e0a030' }); windowPic(scene, 1.0, 1.4, 2.2, 2.7, -2.17);
for (const x of [0.2, 1.4]) lamp(scene, x, -1.5);
// estante con frascos
block(scene, 0x7a4b2a, -0.5, 1.5, 3.35, 3.45, -1.7, -2.15, 0.014);
[[-0.2, 0xe0a030], [0.2, 0x3f8f6b], [0.6, 0xc8443a], [1.0, 0x3b82c4], [1.3, 0xf2c230]].forEach(([x, col]) => { block(scene, col, x - 0.12, x + 0.12, 3.45, 3.78, -1.85, -2.1, 0.012); block(scene, 0xe9e4d6, x - 0.09, x + 0.09, 3.78, 3.86, -1.9, -2.05, 0.01); });
// sartenes colgando
const hang = [-1.2, 0.4, 1.8].map((x, i) => { const g = new THREE.Group(); g.position.set(x, 4.6, -2.05); scene.add(g); const rod = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.8), INK); rod.position.y = -0.4; g.add(rod); disc(g, 0.26, INK, 0, -1.0, 0); disc(g, 0.22, [0x9aa3ae, 0xc9ced6, 0x8a929c][i], 0, -1.0, 0.01); disc(g, 0.1, 0x6a737d, 0, -1.0, 0.02); return g; });
// cocina con olla y vapor
block(scene, 0xdfe3ea, 1.1, 2.5, 0, 0.82, -1.0, -2.0, 0.02); block(scene, 0x4a505c, 1.15, 2.45, 0.82, 0.86, -1.05, -1.95, 0.012);
const pot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.34, 20), flat(0x9aa3ae)), 0.016); pot.position.set(1.8, 1.05, -1.5); scene.add(pot);
const steam = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(m); return m; });
// mesada y tabla
block(scene, 0x7a4b2a, -2.3, 1.0, 0, 0.7, 0.12, 0.8, 0.018); block(scene, 0x9a6638, -2.36, 1.06, 0.7, 0.76, 0.08, 0.84, 0.016);
block(scene, 0xd9a65a, -0.35, 0.65, 0.76, 0.81, 0.22, 0.7, 0.012);
for (const x of [-1.9, -1.45]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.2, 18), flat(x < -1.7 ? 0xd9c27a : 0x8fbf6a)), 0.014); b.position.set(x, 0.86, 0.45); scene.add(b); }
const OX = 0.15, OZ = 0.46, OY = 0.81;                    // dónde queda la cebolla en la tabla
const onion = makeOnion(0.22);
const chef = makeToon({ shirt: 0xf4f1e8, hair: 0x6b4a2a, hat: { type: 'top', color: 0xffffff, band: 0xf4f1e8 }, mustache: true, detail: ['apron', 'buttons'], trim: 0x3b82c4 }); scene.add(chef.root);
const knife = new THREE.Group(); scene.add(knife);
block(knife, 0x3a2a1f, -0.03, 0.03, 0.0, 0.17, 0.03, -0.03, 0.012); block(knife, 0xdfe3ea, -0.03, 0.03, -0.36, 0.0, 0.012, -0.012, 0.01);
block(knife, 0xf4f6f9, -0.03, 0.03, -0.36, -0.26, 0.016, -0.016, 0.0);
const SLICE = Array.from({ length: 5 }, () => { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.06), flat(0xf1c9de)), 0.008); m.visible = false; scene.add(m); return m; });
const tears = Array.from({ length: 8 }, () => { const g = new THREE.Group(); const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), flat(0x7cc4f0)), 0.28); g.add(b); g.visible = false; scene.add(g); return g; });
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.34));
const qMark = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.5);

// =====================================================================================
// DENTRO DE LA CÉLULA (x = 40)
// =====================================================================================
{ // fondo: tejido de cebolla con otras células
  picture(scene, 12, 9, CX, 1.2, -1.6, (g, W, H) => {
    g.fillStyle = '#fbe3ee'; g.fillRect(0, 0, W, H);
    const cell = (x, y, w, h, col) => { g.fillStyle = '#1e1428'; g.beginPath(); g.roundRect(x - 8, y - 8, w + 16, h + 16, 40); g.fill(); g.fillStyle = '#9fd47a'; g.beginPath(); g.roundRect(x - 2, y - 2, w + 4, h + 4, 36); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(x + 10, y + 10, w - 20, h - 20, 28); g.fill(); g.fillStyle = '#e9a3c4'; g.beginPath(); g.arc(x + w * 0.7, y + h * 0.7, 14, 0, 7); g.fill(); };
    const cw = W / 4, ch = H / 3.4;
    for (let j = -1; j < 4; j++) for (let i = -1; i < 5; i++) cell(i * cw + (j % 2 ? cw / 2 : 0) + 6, j * ch + 6, cw - 12, ch - 12, ['#fdf0f6', '#f8d9e8', '#fff7fb'][(i + j + 9) % 3]);
  }, 1024);
}
const cell = new THREE.Group(); cell.position.set(CX, 1.2, 0); scene.add(cell);
{ const o = k.poly(cell, rr(1.06, 1.42, 0.3), 0x6dbb58, 0.07); o.position.z = 0.02;
  const i = k.poly(cell, rr(0.94, 1.3, 0.24), 0xfff3cf, 0.04); i.position.z = 0.03;
  const v = k.poly(cell, rr(0.42, 1.12, 0.2), 0xffeaa0, 0.035); v.position.set(-0.5, 0, 0.04);              // compartimento de los compuestos
  const nuc = k.poly(cell, rr(0.2, 0.17, 0.08), 0xe9a3c4, 0.03); nuc.position.set(0.58, 1.0, 0.04);
  for (let n = 0; n < 5; n++) { const m = disc(cell, 0.028, 0xd9b84a, -0.82 + n * 0.17, -1.2, 0.05); } }
const divider = new THREE.Group(); divider.position.set(0, 0, 0.06); cell.add(divider);
{ const w = k.poly(divider, [[-0.06, -1.15], [0.06, -1.15], [0.06, 1.15], [-0.06, 1.15]], 0xc07a3a, 0.03); for (let i = 0; i < 9; i++) k.plane(divider, 0x7a4b2a, 0.12, 0.02, 0, -1.0 + i * 0.25, 0.01); }
const shards = Array.from({ length: 7 }, (_, i) => { const g = k.poly(scene, [[-0.07, -0.05], [0.08, -0.04], [0.05, 0.09], [-0.06, 0.07]], 0xc07a3a, 0.025); g.visible = false; return g; });
const bigKnife = new THREE.Group(); scene.add(bigKnife);
{ const bl = k.poly(bigKnife, [[-0.34, 0], [0.34, 0], [0.34, 2.7], [-0.34, 2.9]].map(([x, y]) => [x, y - 2.7]), 0xdfe3ea, 0.05);
  k.plane(bigKnife, 0xf4f6f9, 0.08, 2.5, -0.18, -1.3 + 1.2, 0.01);
  block(bigKnife, 0x3a2a1f, -0.2, 0.2, 2.2 - 0.0, 3.8, 0.1, -0.1, 0.02); for (const y of [2.5, 3.1, 3.55]) disc(bigKnife, 0.04, 0xc9ced6, 0, y, 0.11); }
const sulf = [0, 1, 2].map(() => makeBlob({ color: 0xffd23a, spots: Object.assign([[-0.35, -0.35, 0.16], [0.45, -0.2, 0.12]], { color: 0xff9a1a }) }));
const enz1 = makeBlob({ color: 0x59c36a, spots: Object.assign([[0.4, -0.4, 0.15], [-0.5, -0.2, 0.1]], { color: 0x3f9f50 }) });
const enz2 = makeBlob({ color: 0x4aa8e8, spots: Object.assign([[0.35, -0.45, 0.15]], { color: 0x2f7fc0 }) });
const flash = k.glyph('✦', '#fff6b0', 0.8);

// =====================================================================================
// EL OJO (x = 80)
// =====================================================================================
const EY = 0.9;
picture(scene, 12, 9, EX, 1.4, -0.5, (g, W, H) => { g.fillStyle = '#f2c9a4'; g.fillRect(0, 0, W, H); const r = (n) => (Math.sin(n * 91.7) * 43758.5) % 1; g.fillStyle = 'rgba(200,140,100,0.5)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(Math.abs(r(i)) * W, Math.abs(r(i + 100)) * H, 3 + Math.abs(r(i + 7)) * 4, 0, 7); g.fill(); } }, 512);
disc(scene, 1.06, INK, EX, EY, 0.0, 0.72); disc(scene, 1.0, 0xffffff, EX, EY, 0.01, 0.66);
const redOverlay = new THREE.MeshBasicMaterial({ color: 0xff3a3a, transparent: true, opacity: 0 }); disc(scene, 0.97, redOverlay, EX, EY, 0.015, 0.63);
const iris = new THREE.Group(); iris.position.set(EX, EY, 0.02); scene.add(iris);
disc(iris, 0.46, INK, 0, 0, 0); disc(iris, 0.42, 0x3f8fbf, 0, 0, 0.003); disc(iris, 0.31, 0x2f6a94, 0, 0, 0.006);
const pupil = disc(iris, 0.17, INK, 0, 0, 0.01); disc(iris, 0.07, 0xffffff, -0.12, 0.14, 0.015); disc(iris, 0.035, 0xffffff, 0.1, -0.1, 0.015);
const cornea = disc(scene, 0.5, new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.18 }), EX, EY, 0.03);
const lidU = new THREE.Group(), lidD = new THREE.Group(); scene.add(lidU, lidD);
{ disc(lidU, 5, INK, 0, 0, 0.03, 2.5); disc(lidU, 4.98, 0xf2c9a4, 0, 0.03, 0.04, 2.47);
  disc(lidD, 5, INK, 0, 0, 0.03, 2.5); disc(lidD, 4.98, 0xf2c9a4, 0, -0.03, 0.04, 2.47); }
const lashes = []; for (let i = 0; i < 7; i++) { const a = lerp(2.55, 0.6, i / 6); const l = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.3), INK); l.userData.a = a; scene.add(l); lashes.push(l); }
const brow = new THREE.Group(); brow.position.set(EX - 0.05, 1.8, 0.08); scene.add(brow);
{ const b = k.poly(brow, [[-0.95, -0.1], [-0.6, 0.12], [0.2, 0.17], [0.95, -0.02], [0.9, -0.14], [0.2, 0.0], [-0.6, -0.1]], 0x4a3322, 0.05); }
const nervePts = [[EX - 0.95, 1.1], [EX - 1.3, 1.7], [EX - 1.05, 2.5], [EX - 0.55, 3.0]];
const nerveCurve = new THREE.CatmullRomCurve3(nervePts.map(([x, y]) => V(x, y, 0.07)));
{ const sp = nerveCurve.getPoints(30); const inkM = new THREE.Mesh(new THREE.TubeGeometry(nerveCurve, 40, 0.075, 6), INK); scene.add(inkM); const nv = new THREE.Mesh(new THREE.TubeGeometry(nerveCurve, 40, 0.052, 6), basic(0xffd23a)); nv.position.z = 0.012; scene.add(nv); }
const brainG = new THREE.Group(); brainG.position.set(EX - 0.2, 3.25, 0.1); scene.add(brainG);
picture(brainG, 1.5, 1.2, 0, 0, 0, (g, W, H) => {
  g.fillStyle = '#1e1428'; for (const [x, y, r] of [[0.32, 0.5, 0.3], [0.5, 0.36, 0.34], [0.68, 0.5, 0.3], [0.5, 0.64, 0.32]]) { g.beginPath(); g.arc(x * W, y * H, r * W * 0.8 + 10, 0, 7); g.fill(); }
  g.fillStyle = '#f4a3bd'; for (const [x, y, r] of [[0.32, 0.5, 0.3], [0.5, 0.36, 0.34], [0.68, 0.5, 0.3], [0.5, 0.64, 0.32]]) { g.beginPath(); g.arc(x * W, y * H, r * W * 0.8, 0, 7); g.fill(); }
  g.strokeStyle = '#c9728f'; g.lineWidth = 7; g.lineCap = 'round'; for (const [a, b, c2, d] of [[0.3, 0.45, 0.42, 0.55], [0.55, 0.3, 0.5, 0.5], [0.7, 0.42, 0.6, 0.6], [0.4, 0.7, 0.55, 0.62]]) { g.beginPath(); g.moveTo(a * W, b * H); g.quadraticCurveTo((a + c2) / 2 * W, (b + d) / 2 * H - 18, c2 * W, d * H); g.stroke(); }
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W * 0.43, H * 0.5, 13, 0, 7); g.arc(W * 0.6, H * 0.5, 13, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(W * 0.43 + 4, H * 0.5 - 4, 5, 0, 7); g.arc(W * 0.6 + 4, H * 0.5 - 4, 5, 0, 7); g.fill();
}, 384);
const pulses = Array.from({ length: 5 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), flat(0xffffff)), 0.22); m.visible = false; scene.add(m); return m; });
const gland = makeBlob({ color: 0x5aa9e6, spots: Object.assign([[-0.4, -0.3, 0.14]], { color: 0x3b82c4 }) });
const eyeTears = Array.from({ length: 10 }, () => { const g = new THREE.Group(); const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), flat(0x7cc4f0)), 0.25); g.add(b); g.visible = false; scene.add(g); return g; });
const eyeGas = Array.from({ length: 4 }, () => makeBlob({ color: 0xb98be8, lumps: 4 }));
const bangE = k.glyph('!', '#ffd23a', 0.7), qE = k.glyph('✓', '#59c36a', 0.7);

// ---------- ayudas de pose ----------
const chefX = -0.3, chefZ = -0.25;
function chopState(t) {                                    // altura de la mano del cuchillo y tajos
  if (t < CUT1 - 0.55) return { h: 1.55 + 0.03 * Math.sin(t * 4), x: OX, hit: 0 };
  const per = 0.5, n = Math.floor((t - (CUT1 - 0.55)) / per), ph = ((t - (CUT1 - 0.55)) % per) / per;
  const d = ph < 0.45 ? (ph / 0.45) ** 2 : 1 - lin(ph, 0.45, 1) ** 0.8;
  return { h: lerp(1.55, 1.2, d), x: OX - 0.32 + 0.16 * (n % 5), hit: n };
}
function poseChef(t) {
  const onKitchen = t < c[1] || (t >= c[4] && t < c[5]) || t >= c[7];
  chef.root.visible = onKitchen; knife.visible = onKitchen;
  if (!onKitchen) return;
  let handR, wR = 1, handL = V(OX - 0.34, 0.92, OZ + 0.02), wL = 1, mood = 'neutral', moodKeys, face = 0.12, lean = 0, kn = null;
  if (t < c[1]) {
    const s = chopState(t); kn = s; handR = V(s.x, s.h, OZ);
    moodKeys = [[0, 'neutral'], [llorarT + 0.35, 'worried'], [llorarT + 1.3, 'angry']]; handL = t > CUT1 ? V(s.x + 0.4, 0.92, OZ + 0.02) : V(OX - 0.4, 0.92, OZ + 0.04);
  } else if (t < c[5]) {                                   // c4: baja el cuchillo y el gas le llega
    handR = V(OX + 0.3, 1.1 + 0.03 * Math.sin(t * 5), OZ + 0.1); handL = V(OX - 0.55, 1.05, OZ + 0.15);
    moodKeys = [[c[4], 'neutral'], [volT + 1.0, 'surprised'], [ojoT + 0.4, 'worried'], [ojoT + 1.2, 'angry']]; face = 0.1;
  } else {                                                 // c7
    const fin = t >= cortarlaT - 0.2; const h = fin ? lerp(1.55, 1.2, lin(t, cortarlaT - 0.2, LAND_B)) : 1.55 + 0.03 * Math.sin(t * 3);
    const up = t > LAND_B + 0.05 ? lerp(1.2, 1.55, prog(t, LAND_B + 0.05, LAND_B + 0.4)) : h;
    handR = V(OX + 0.0, fin ? up : h, OZ); handL = V(OX - 0.4, 0.92, OZ + 0.04);
    moodKeys = [[c[7], 'happy'], [cortarlaT - 0.3, 'neutral'], [LAND_B + 0.3, 'worried']]; kn = { h: fin ? up : h };
  }
  chef.pose(alive({ x: chefX, z: chefZ, face, lean, squash: breathe(t), blink: blinkAt(t, 0.3), look: V(0.2, 1.3, 3.2), handR, wR, handL, wL, ...moodAt(t, moodKeys) }, t, 0.6));
  chef.hand(1, knife.position); knife.position.y += 0.02; knife.rotation.z = 0.0; knife.rotation.x = 0;
  chef.head.getWorldPosition(T.head);
}
function poseOnion(t) {
  const kit = t < c[1] || (t >= c[4] && t < c[5]) || t >= c[7];
  onion.root.visible = kit; if (!kit) return;
  const cutAt = t < c[1] ? CUT1 + 0.12 : t < c[5] ? -1 : LAND_B;                  // c4 ya está cortada; c7 se corta en cortarla
  const isCut = t < c[1] ? t >= cutAt : t < c[5] ? true : t >= cutAt;
  const pop = back(lin(t, cutAt, cutAt + 0.3));
  onion.whole.visible = !isCut; onion.halves.visible = isCut;
  onion.root.position.set(OX, OY + 0.2 * 0.88 + 0.01, OZ); onion.root.rotation.y = 0;
  if (!isCut) { const w = settle(t, t < c[1] ? 0 : 99); onion.whole.rotation.z = 0.05 * Math.sin(t * 2); onion.whole.scale.set(1, breathe(t, 2), 1); }
  else onion.halfList.forEach((h, i) => { const s = i ? 1 : -1; h.position.x = s * 0.24 * (isCut && t >= cutAt ? 0.4 + 0.6 * pop : 1); h.position.y = hop(t, cutAt + 0.02, 0.1, 0.35) * (i ? 1 : 0.7); h.rotation.z = s * -0.12 * pop; });
  // tajadas que saltan en cada tajo
  const n = t < c[1] ? (chopState(t).hit) : 0;
  SLICE.forEach((m, i) => {
    const per = 0.5, landT = CUT1 - 0.55 + per * (i + 0.45) + (n > i + 4 ? per * 5 * Math.floor((n - i) / 5) : 0), u = (t - landT) / 0.5;
    m.visible = t < c[1] && t > landT && u < 1; if (!m.visible) return;
    m.position.set(OX + 0.3 + i * 0.07 + u * 0.15, OY + 0.05 + 0.15 * Math.sin(PI * clamp01(u)) , OZ + 0.1 + 0.04 * i); m.rotation.set(u * 6, u * 4, 0);
  });
}
function poseTears(t) {
  tears.forEach(g => { g.visible = false; });
  const ranges = [[llorarT + 0.3, c[1]], [ojoT + 1.2, c[5]], [cortarlaT + 0.7, END + 1]];
  if (!ranges.some(([a, b]) => t >= a && t < b)) return;
  tears.forEach((g, i) => {
    const side = i % 2 ? 1 : -1, per = 0.9, u = (((t - i * 0.23) % per) + per) % per / per;
    const sx = T.head.x + side * 0.12, sy = T.head.y + 0.0, sz = T.head.z + 0.27;
    g.visible = true; g.position.set(sx + side * 0.025 * u, sy - 0.05 - 0.95 * u * u, sz); g.scale.set(0.035, 0.05 * (1 + 0.5 * u), 0.035);
  });
}
function poseGasKitchen(t) {
  gasBlobs.forEach(b => b.pose({ r: 0 }));
  if (t < c[4] + 0.2 || t >= c[5]) { /* nada */ } else {
    gasBlobs.forEach((b, i) => {
      const s = volT - 0.4 + i * 0.32, e = (t - s) / 2.4; if (e < 0 || e > 1) return;
      const k1 = easeIO(clamp01(e));
      T.a.set(OX + (i % 3 - 1) * 0.12, OY + 0.4, OZ + 0.1); T.b.copy(T.head); T.b.z += 0.34; T.b.y -= 0.02; T.b.x += (i % 2 ? 0.1 : -0.1);
      const x = lerp(T.a.x, T.b.x, k1) + 0.16 * Math.sin(e * 9 + i), y = lerp(T.a.y, T.b.y, k1) + 0.25 * Math.sin(PI * clamp01(e * 1.1)) + 0.04 * Math.sin(t * 6 + i), z = lerp(T.a.z, T.b.z, k1) + 0.05 * i;
      const r = 0.095 * clamp01(e * 6) * (1 - 0.97 * prog(e, 0.62, 0.92));
      b.pose({ x, y, z, r, mood: i % 2 ? 'angry' : 'worried', t, kk: i * 0.4, squash: 1 + 0.08 * Math.sin(t * 8 + i), look: V(T.b.x, T.b.y, 3) });
    });
  }
  // gas del final (el que "se fabrica al cortarla")
  if (t >= LAND_B) gasBlobs.forEach((b, i) => {
    if (i > 3) return; const s = LAND_B + i * 0.18, e = (t - s) / 2.2; if (e < 0) return; const e2 = e % 1.2;
    b.pose({ x: OX + (i - 1.5) * 0.18 + 0.12 * Math.sin(e * 5 + i), y: OY + 0.3 + 0.7 * e2, z: OZ + 0.15, r: 0.15 * clamp01(e * 5) * (1 - prog(e2, 0.9, 1.2) * 0.9), mood: 'angry', t, kk: i, look: V(0, 1.5, 3) });
  });
  // vapor
  steam.forEach((m, i) => { const u = ((t * 0.5 + i / 5) % 1); m.position.set(1.8 + 0.12 * Math.sin(u * 7 + i), 1.3 + 0.9 * u, -1.5); m.scale.setScalar(0.1 + 0.16 * u); m.material.opacity = 0.7 * (1 - u); });
  hang.forEach((g, i) => { g.rotation.z = 0.06 * Math.sin(t * 1.6 + i * 1.7); });
}
const easeIO = u => u * u * (3 - 2 * u);

function poseCell(t) {
  const on = t >= c[1] && t < c[4]; const vis = on;
  [divider, cell, bigKnife, flash].forEach(o => { o.visible = vis || o === cell; });
  [...sulf, enz1, enz2].forEach(b => b.pose({ r: 0 })); shards.forEach(s => { s.visible = false; }); gasBig.pose({ r: 0 }); flash.visible = false;
  if (!on) { bigKnife.visible = false; divider.visible = false; return; }
  const brk = rompeT + 0.05, mix = mezT, reac = fabT - 0.5, cx = CX, cy = 1.2;
  // cuchillo
  const kin = lin(t, cuchT - 0.15, brk), kout = prog(t, brk + 0.6, brk + 1.1);
  bigKnife.visible = t >= cuchT - 0.4 && t < brk + 1.2;
  bigKnife.position.set(cx, lerp(6.8, 1.0, kin * kin) + 3 * kout * kout - 0.0, 0.3); bigKnife.rotation.z = 0.04 * Math.sin(t * 20) * (1 - kin) * 0;
  const broke = t >= brk;
  divider.visible = !broke; if (!broke) divider.position.x = 0.012 * Math.sin(t * 40) * win(t, brk - 0.4, brk, 0.1);
  shards.forEach((s, i) => { const u = (t - brk) / 0.9; s.visible = broke && u < 1; const a = (i / 7) * PI * 2; s.position.set(cx + 0.05 * Math.cos(a) + 0.5 * Math.cos(a) * u, cy + 0.3 * (i - 3) / 3 + 0.4 * Math.sin(a) * u - 0.9 * u * u, 0.25); s.rotation.z = u * 8 * (i % 2 ? 1 : -1); s.scale.setScalar(1 - 0.5 * u); });
  // azufre
  sulf.forEach((b, i) => {
    const home = [[-0.62, 0.62], [-0.3, 0.05], [-0.62, -0.62]][i], bx = cx + home[0], by = cy + home[1];
    let x = bx + 0.05 * Math.sin(t * 2.2 + i * 2), y = by + 0.05 * Math.cos(t * 1.9 + i);
    const m = prog(t, mix - 0.1, mix + 1.4);
    x = lerp(x, cx + 0.62 * (i - 1) + 0.05 * Math.sin(t * 7 + i), easeIO(m)); y = lerp(y, cy + 0.78 + 0.05 * Math.sin(t * 8 + i * 1.7), easeIO(m));
    const shrink = prog(t, fabT, fabT + 0.45);
    b.pose({ x, y, z: 0.2, r: (0.24 - 0.004 * i) * popIn(t, entT + 0.1 + 0.1 * i, END) * (1 - shrink), squash: settle(t, entT + 0.3 + 0.1 * i, 0.15) * (1 + 0.05 * Math.sin(t * 3 + i)) * (1 - 0.1 * win(t, brk, brk + 0.5, 0.2)), t, kk: i * 0.8,
      mood: t < brk ? 'neutral' : t < reac ? 'surprised' : 'worried', look: V(0, 1.2, 3) });
  });
  { // enzima 1
    const m = prog(t, mix - 0.1, mix + 1.2), shrink = prog(t, fabT, fabT + 0.45);
    const x = lerp(cx + 0.55 + 0.06 * Math.sin(t * 2), cx - 0.4 + 0.04 * Math.sin(t * 7), easeIO(m)), y = lerp(cy - 0.1 + 0.07 * Math.cos(t * 1.7), cy - 0.5 + 0.05 * Math.sin(t * 9), easeIO(m));
    enz1.pose({ x, y, z: 0.25, r: 0.32 * popIn(t, entT + 0.05, END) * (1 - shrink), squash: settle(t, entT + 0.25, 0.15) * (1 + 0.04 * Math.sin(t * 3)), t, kk: 1.1,
      mood: t < brk ? 'neutral' : t < reac ? 'happy' : 'surprised', look: V(cx - 1, cy, 3) });
  }
  { // enzima 2: entra por la derecha en "otra"
    const e = lin(t, otraT - 0.1, reacT + 0.1), shrink = prog(t, fabT, fabT + 0.45), vis = t > otraT - 0.3;
    const x = lerp(cx + 2.4, cx + 0.42, back(e)) + 0.04 * Math.sin(t * 5), y = cy + 0.9 - 1.4 * easeIO(e) + 0.05 * Math.sin(t * 4);
    T.e.set(x, y + 0.3, 0.3);
    enz2.pose({ x, y, z: 0.3, r: vis ? 0.3 * popIn(t, otraT - 0.3, END) * (1 - shrink) : 0, squash: settle(t, reacT, 0.15), t, kk: 2, mood: t < fabT ? 'happy' : 'surprised', look: V(cx, cy, 3) });
  }
  // flash y gas
  const fl = win(t, fabT - 0.1, fabT + 0.5, 0.15); flash.visible = fl > 0.01; if (flash.visible) { flash.position.set(cx + 0.1, cy + 0.1, 0.9); flash.scale.setScalar(Math.max(fl, 0.001) * 1.0); flash.rotation.z = t * 3; }
  const g = back(lin(t, fabT + 0.05, fabT + 0.6)), rise = prog(t, irriT - 0.2, c[4]);
  gasBig.pose({ x: cx + 0.1, y: cy + 0.1 + 0.9 * easeIO(rise) + 0.04 * Math.sin(t * 6), z: 0.4, r: 0.62 * g * (1 + 0.05 * Math.sin(t * 7)), squash: 1 + 0.06 * Math.sin(t * 6), t, kk: 3, mood: 'angry', look: V(cx, cy + 1, 3) });
  sparks.forEach((m, i) => { const kk = (on && t > mezT && t < reacT) ? popIn(t, mezT + 0.1 * i, mezT + 0.9 + 0.1 * i) : 0; k.glyphAt(m, T.a.set(cx, cy + 0.1, 0.5), [-0.4, 0.4, -0.2, 0.3][i], [0.5, 0.35, -0.4, -0.45][i], kk, t * 2 + i); });
}

// ---------- el ojo ----------
function poseEye(t) {
  const on = t >= c[5] && t < c[7]; eyeGas.forEach(b => b.pose({ r: 0 })); gland.pose({ r: 0 }); eyeTears.forEach(g => { g.visible = false; }); pulses.forEach(m => { m.visible = false; });
  bangE.visible = false; qE.visible = false;
  const hide = on ? 1 : 0; [lidU, lidD, brow, brainG, iris, cornea].forEach(o => { o.visible = true; });
  const irr = on ? win(t, c[5] - 3.2, lavarT + 0.2, 0.5) : 0;          // irritación del ojo
  const clean = prog(t, diluT, lavarT + 0.9), gasIn = lin(t, c[5] - 0.2, c[5] + 0.7);
  const tIn = on ? t : 0;
  redOverlay.opacity = on ? 0.26 * Math.min(1, prog(t, c[5] + 0.3, nerT + 1.0)) * (1 - 0.8 * clean) : 0;
  const squint = on ? 0.3 * prog(t, c[5] + 0.4, nerT + 0.4) * (1 - 0.7 * prog(t, glaT, lavarT)) : 0;
  const bl = on ? blinkAt(t, 0.7) : 0;
  const open = Math.max(squint, bl * 0.95);
  const close = lerp(0, 0.95, open) + (t > glaT + 0.4 && on ? 0.1 * Math.sin((t - glaT) * 9) * win(t, glaT, lavarT + 0.5, 0.2) : 0);
  lidU.position.set(EX, EY + 0.72 + 2.5 - 1.3 * close, 0); lidD.position.set(EX, EY - 0.72 - 2.5 + 0.5 * squint, 0); lidU.visible = close > 0.02; lidD.visible = squint > 0.02;
  lashes.forEach(l => { const a = l.userData.a; l.position.set(EX + Math.cos(a) * 1.0, EY + Math.sin(a) * 0.68, 0.02); l.rotation.z = a - PI / 2; });
  iris.position.set(EX + 0.08 * Math.sin(t * 0.8) * (on ? 1 : 0) - 0.06 * irr, EY - 0.03 * irr, 0.02); pupil.scale.set(0.17 * (1 - 0.35 * irr), 0.17 * (1 - 0.35 * irr), 1);
  brow.position.set(EX - 0.05, 1.8 - 0.14 * (squint / 0.3 || 0) + 0.0, 0.08); brow.rotation.z = -0.08 * (squint / 0.3 || 0) * 1 + 0.03 * Math.sin(t * 1.1);
  if (!on) return;
  // gas que llega y se lava
  eyeGas.forEach((b, i) => {
    const s = c[5] - 0.0 + 0.0 * i, e = clamp01((t - (c[5] - 0.1 + i * 0.12)) / 0.8), land = [[-0.55, 0.12], [0.0, 0.32], [0.5, 0.1], [-0.05, -0.28]][i];
    const gx = lerp(EX - 2.4, EX + land[0] * 1.0, easeIO(e)), gy = lerp(EY + 0.9 - i * 0.3, EY + land[1] * 0.7, easeIO(e));
    const wash = prog(t, diluT + 0.2 + 0.28 * i, diluT + 0.9 + 0.28 * i);
    b.pose({ x: gx + 0.03 * Math.sin(t * 7 + i), y: gy + 0.03 * Math.cos(t * 6 + i), z: 0.2 + 0.01 * i, r: 0.15 * clamp01(e * 3) * (1 - wash), mood: 'angry', t, kk: i * 0.5, squash: 1 + 0.06 * Math.sin(t * 9 + i), look: V(EX, EY, 3) });
  });
  // nervio: pulsitos hacia el cerebro
  const pu = prog(t, avisT - 0.2, c[6] + 0.2) * (1 - prog(t, c[6] + 0.2, c[6] + 0.5));
  pulses.forEach((m, i) => { const u = ((t - avisT + 0.2) * 0.9 - i * 0.2); if (u < 0 || u > 1 || t > c[6] + 0.6) return; m.visible = true; nerveCurve.getPoint(clamp01(u), T.c); m.position.copy(T.c); m.position.z += 0.05; m.scale.setScalar(0.065 * (1 + 0.3 * Math.sin(t * 20))); });
  const bk = popIn(t, cerT, c[6] + 0.2) + 0 * pu; k.glyphAt(bangE, T.a.set(EX - 0.2, 3.25, 0.2), 0.95, 0.5, bk, 0.15 * Math.sin(t * 9));
  brainG.position.y = 3.25 + 0.05 * Math.sin(t * 5) * win(t, cerT, c[6], 0.2); brainG.scale.setScalar(1 + 0.12 * Math.sin(t * 14) * win(t, cerT, c[6], 0.2)); brainG.visible = t < diluT - 0.3;
  // glándula
  const gg = popIn(t, glaT - 0.3, END + 2);
  gland.pose({ x: EX + 1.0, y: 1.55 + 0.04 * Math.sin(t * 3), z: 0.2, r: 0.3 * gg, squash: settle(t, sueltT, 0.2) * (1 + 0.06 * Math.sin(t * 9) * win(t, sueltT, lavarT, 0.2)), t, kk: 2.2, mood: t < sueltT ? 'neutral' : 'happy', look: V(EX, EY, 3) });
  eyeTears.forEach((g, i) => {
    const s = sueltT + 0.1 + i * 0.42, per = 1.5, u = (t - s); if (u < 0 || t > lavarT + 1.8) return; const e = (u % per) / per;
    // sale de la glándula, cruza el ojo y cae
    const sx = EX + 0.9, sy = 1.35, tx = EX - 0.1 - 0.12 * (i % 3), ty = EY - 0.7;
    const e1 = Math.min(1, e / 0.7), e2 = prog(e, 0.7, 1);
    const x = lerp(sx, tx, easeIO(e1)) - 0.1 * Math.sin(PI * e1), y = e < 0.7 ? lerp(sy, EY + 0.1 - 0.1 * (i % 3) * 0.5, easeIO(e1)) : lerp(EY + 0.1, ty - 0.9 * e2 * e2, easeIO(prog(e, 0.7, 0.85)) * 0.6 + 0.4 * e2);
    g.visible = true; g.position.set(x, e < 0.7 ? y : ty + (EY + 0.05 - ty) * (1 - easeIO(prog(e, 0.7, 0.9))) - 1.0 * e2 * e2, 0.25);
    g.scale.set(0.1, 0.13, 0.1); g.rotation.z = 0;
  });
  qE.visible = false;
}

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [OX - 0.15, 1.5, 5.0], look: [OX - 0.15, 1.2, 0] },
  { t: CUT1 - 0.5, pos: [OX, 1.5, 3.9], look: [OX, 1.0, 0] },
  { t: llorarT - 0.1, pos: [chefX + 0.05, 1.85, 3.5], look: [chefX, 1.85, 0] },
  { t: llorarT + 1.8, pos: [OX - 0.2, 1.5, 4.7], look: [OX - 0.2, 1.1, 0] },
  { t: f2 - 0.9, pos: [0.0, 1.35, 3.8], look: [0.0, 1.05, 0] },
  { t: f2, pos: [chefX + 0.05, 1.85, 3.5], look: [chefX, 1.85, 0] },
  { t: f2 + 1.5, pos: [-0.05, 1.3, 3.8], look: [-0.05, 1.0, 0] },
  { t: dondeT - 0.3, pos: [OX - 0.1, 1.5, 5.4], look: [OX - 0.1, 1.2, 0] },
  { t: c[1], pos: [CX, 1.2, 6.4], look: [CX, 1.2, 0], cut: true },
  { t: azufreT - 0.1, pos: [CX - 0.5, 1.2, 4.0], look: [CX - 0.5, 1.1, 0] },
  { t: sepT - 0.1, pos: [CX, 1.4, 7.0], look: [CX, 1.4, 0] },
  { t: enzT - 0.1, pos: [CX + 0.45, 1.2, 4.0], look: [CX + 0.45, 1.15, 0] },
  { t: c[2], pos: [CX, 2.2, 8.2], look: [CX, 2.2, 0], cut: true },
  { t: rompeT - 0.2, pos: [CX, 1.6, 5.8], look: [CX, 1.4, 0], glide: true },
  { t: rompeT + 0.45, pos: [CX, 1.4, 5.8], look: [CX, 1.4, 0] },
  { t: mezT - 0.1, pos: [CX + 0.1, 1.5, 5.6], look: [CX + 0.1, 1.5, 0] },
  { t: c[3], pos: [CX, 1.4, 6.8], look: [CX, 1.4, 0], cut: true },
  { t: reacT - 0.1, pos: [CX, 1.4, 6.0], look: [CX, 1.4, 0] },
  { t: fabT - 0.2, pos: [CX, 1.4, 5.2], look: [CX, 1.3, 0] },
  { t: irriT - 0.1, pos: [CX, 1.9, 7.0], look: [CX, 1.9, 0], glide: true },
  { t: c[4], pos: [OX - 0.1, 1.5, 6.4], look: [OX - 0.1, 1.2, 0], cut: true },
  { t: subeT, pos: [OX - 0.1, 1.5, 4.9], look: [OX - 0.1, 1.2, 0] },
  { t: ojoT - 0.5, pos: [chefX + 0.05, 1.55, 3.3], look: [chefX, 1.5, 0] },
  { t: c[5], pos: [EX, 1.0, 5.6], look: [EX, 0.95, 0], cut: true },
  { t: nerT - 0.1, pos: [EX - 0.3, 1.7, 8.0], look: [EX - 0.3, 1.9, 0] },
  { t: cerT - 0.2, pos: [EX - 0.3, 2.3, 6.4], look: [EX - 0.3, 2.4, 0] },
  { t: c[6], pos: [EX + 0.35, 1.8, 8.4], look: [EX + 0.35, 1.8, 0] },
  { t: sueltT, pos: [EX + 0.35, 1.5, 7.2], look: [EX + 0.35, 1.5, 0] },
  { t: diluT, pos: [EX, 1.0, 5.4], look: [EX, 0.95, 0] },
  { t: c[7], pos: [OX - 0.1, 1.5, 6.2], look: [OX - 0.1, 1.2, 0], cut: true },
  { t: enteraT - 0.3, pos: [OX - 0.05, 1.3, 4.3], look: [OX - 0.05, 1.1, 0] },
  { t: nadieT, pos: [chefX + 0.05, 1.55, 3.6], look: [chefX, 1.5, 0] },
  { t: cortarlaT - 0.5, pos: [OX - 0.05, 1.4, 4.1], look: [OX - 0.05, 1.1, 0] },
  { t: LAND_B + 0.5, pos: [OX - 0.1, 1.5, 5.6], look: [OX - 0.1, 1.3, 0] },
]);

// ---------- carteles ----------
tag({ text: '¿Por qué llora?', big: true, off: BIG, from: -0.4, to: llorarT + 1.5 });
tag({ text: 'Un gas nuevo', big: true, off: BIG, from: gasT0 - 0.2, to: f2 });
tag({ text: 'Sin gas guardado', big: true, off: BIG, from: f2, to: dondeT - 0.1 });
tag({ text: '¿De dónde sale?', big: true, off: BIG, from: dondeT - 0.1, to: c[1] });
tag({ text: 'Cebolla', at: () => T.a.set(OX, OY + 0.5, OZ), off: [-150, -170], from: 0.6, to: CUT1 + 0.9 });
tag({ text: 'Dentro de la célula', big: true, off: BIG, from: c[1] + 0.1, to: azufreT - 0.2 });
tag({ text: 'Compuestos de azufre', at: () => T.b.set(CX - 0.62, 1.2, 0.3), off: [0, -430], from: azufreT, to: sepT });
tag({ text: 'Separados', big: true, off: BIG, from: sepT, to: enzT });
tag({ text: 'Enzima', at: () => T.b.set(CX + 0.55, 1.3, 0.3), off: [60, -230], from: enzT, to: c[2] });
tag({ text: '¡Se rompe!', big: true, off: BIG, from: rompeT, to: mezT - 0.1 });
tag({ text: '¡Se mezclan!', big: true, off: BIG, from: mezT, to: c[3] });
tag({ text: 'Otra enzima', at: () => T.e, off: [0, -190], from: otraT, to: reacT + 0.2 });
tag({ text: 'Reacción', big: true, off: BIG, from: reacT, to: fabT });
tag({ text: 'GAS IRRITANTE', big: true, off: BIG, from: fabT + 0.1, to: c[4] });
tag({ text: 'syn-propanotial S-óxido', at: () => T.b.set(CX + 0.1, 2.5, 0.5), off: [0, -200], from: irriT, to: c[4] });
tag({ text: 'Gas', at: () => T.b.set(OX + 0.0, OY + 0.6, OZ), off: [-120, -200], from: volT, to: subeT + 0.8 });
tag({ text: '¡Llega al ojo!', big: true, off: BIG, from: ojoT, to: c[5] });
tag({ text: 'Córnea', at: () => T.cornea, off: [160, 330], from: corT, to: detT + 0.8 });
tag({ text: 'Nervios', at: () => V(EX - 1.2, 1.9, 0.2), off: [-60, -50], from: nerT, to: c[6] - 0.3 });
tag({ text: '¡Cerebro!', big: true, off: BIG, from: cerT, to: c[6] });
tag({ text: 'Glándula lagrimal', at: () => V(EX + 1.0, 1.55, 0.3), off: [-150, -240], from: glaT, to: diluT });
tag({ text: '¡Lágrimas lavan!', big: true, off: BIG, from: diluT - 0.1, to: c[7] });
tag({ text: 'Entera = sin gas', big: true, off: BIG, from: enteraT - 0.2, to: cortarlaT - 0.4 });
tag({ text: 'Se fabrica AL CORTAR', big: true, off: BIG, from: cortarlaT - 0.3, to: END + 1 });

// ---------- sonidos ----------
sfx(CUT1 + 0.15, 'thud', 0.8); sfx(CUT1 + 0.15, 'tap', 0.6);
for (let i = 1; i < 6; i++) sfx(CUT1 + 0.15 + 0.5 * i, 'tap', 0.4);
sfx(llorarT, 'pop', 0.5);
sfx(rompeT, 'riser_to', 0.8); sfx(rompeT + 0.05, 'clang', 0.7); sfx(rompeT + 0.05, 'thud', 0.8);
sfx(mezT, 'pop', 0.7); sfx(vozImpT, 'riser_to', 0.8); sfx(vozImpT, 'boom', 0.5); sfx(fabT, 'boom', 0.6); sfx(fabT + 0.3, 'hiss', 0.4);
sfx(ojoT, 'puff', 0.5); sfx(avisT, 'tap', 0.6); sfx(cerT, 'boom', 0.4); sfx(sueltT, 'splash', 0.5); sfx(lavarT, 'splash', 0.4);
sfx(cortarlaT - 0.25, 'riser_to', 0.7); sfx(LAND_B, 'thud', 0.8); sfx(LAND_B + 0.02, 'hiss', 0.5);

k.follow(t => t < c[1] ? V(OX, 1.2, 0) : t < c[4] ? V(CX, 1.2, 0) : t < c[5] ? V(OX, 1.2, 0) : t < c[7] ? V(EX, 1.2, 0) : V(OX, 1.2, 0));
k.run(t => {
  poseChef(t); poseOnion(t); poseTears(t); poseGasKitchen(t); poseCell(t); poseEye(t);
  k.glyphAt(qMark, T.a.set(OX, OY + 0.4, OZ), 0.3, 0.6, popIn(t, dondeT - 0.1, c[1] - 0.1), 0.15 * Math.sin(t * 6));
  const sp = t >= LAND_B && t < LAND_B + 1.3 ? 1 : 0;
  sparks.forEach((m, i) => { if (t >= c[1] && t < c[4]) return; const kk = sp ? popIn(t, LAND_B + 0.05 * i, LAND_B + 1.0) : 0; k.glyphAt(m, T.a.set(OX, OY + 0.4, OZ), [0.4, 0.62, 0.22, 0.5][i], [0.45, 0.2, 0.7, 0.85][i], kk, t * 2 + i); });
});
